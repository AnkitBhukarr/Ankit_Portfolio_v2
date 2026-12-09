"""Build public/hero/portrait-map.png from scripts/portrait-source.jpg.

The home-page hero draws the portrait as a WebGL point cloud. It reads one
small PNG where each pixel packs three values:

  R = brightness (where points are dense and bright)
  G = depth      (how far the point sits towards the camera)
  B = mask       (1 inside the person, fading to 0 at the bottom)

Cut-out, in three steps:
  1. OUTLINE is traced by hand along the person's edge. Pixels well inside it
     are the person, pixels well outside it are background, and a thin band
     along it is left undecided.
  2. A small classifier learns colour and texture from the decided pixels
     near the band (black shirt is blue-black, the foliage green-black) and
     labels the band.
  3. A guided filter snaps that edge to the real edges in the photo.

If the photo changes, retrace OUTLINE and the head/hand/torso numbers (all in
source-photo pixels) and run:

    python scripts/portrait-map.py

Needs Pillow, numpy, scipy and scikit-learn. Keep FACE_X in
src/components/PointPortrait.jsx in step with HEAD and CROP (the script
prints the value).
"""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from sklearn.ensemble import RandomForestClassifier

SRC = "scripts/portrait-source.jpg"
OUT = "public/hero/portrait-map.png"

# Part of the photo the hero shows (x0, y0, x1, y1).
CROP = (520, 30, 1250, 900)
OUT_W = 440

# The person's edge, clockwise from the top of the hair.
OUTLINE = [
    # hair, right side
    (820, 58), (847, 63), (867, 70), (887, 87), (900, 107), (913, 130), (923, 157),
    (920, 177), (917, 203),
    # right ear, cheek, hand
    (925, 217), (927, 237), (920, 257), (910, 270), (920, 288), (928, 305), (937, 330),
    # right shoulder and raised arm
    (945, 352), (975, 355), (1025, 367), (1045, 380), (1065, 400), (1090, 435),
    (1110, 460), (1120, 485), (1140, 500), (1170, 515), (1195, 540), (1207, 570),
    (1212, 595), (1207, 625), (1190, 645), (1165, 652), (1135, 645), (1100, 630),
    (1065, 615), (1050, 602),
    # right side of the body
    (1035, 610), (1025, 640), (1020, 680), (1023, 750), (1025, 800), (1035, 860),
    (1040, 900),
    # bottom edge of the photo
    (550, 900),
    # left side of the body and shoulder
    (550, 880), (540, 800), (540, 730), (548, 650), (550, 600), (553, 553), (560, 507),
    (567, 473), (573, 447), (580, 433), (593, 420), (620, 405), (653, 392), (680, 380),
    (707, 367), (720, 363), (740, 320), (745, 300), (735, 280),
    # left ear
    (725, 272), (712, 262), (705, 245), (702, 225), (706, 210), (713, 203), (720, 195),
    # hair, left side
    (720, 187), (715, 160), (715, 140), (717, 120), (730, 97), (747, 77), (767, 67),
    (790, 60),
]
BAND = 9  # px either side of OUTLINE left to the classifier

# Rough 3D shape, in photo pixels.
HEAD = dict(cx=820, cy=200, rx=105, ry=142)
HAND = dict(cx=880, cy=330, rx=80, ry=95)  # hand and cup, nearest the camera
NECK = dict(cx=790, rx=60, y0=300, y1=400)
TORSO = dict(cx=800, rx=290, y0=370)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def box(a, r):
    return ndimage.uniform_filter(a, size=2 * r + 1, mode="reflect")


def guided_filter(guide, src, r, eps):
    """He et al.'s guided filter with a grey guide: smooths src but keeps
    the edges that guide has."""
    mean_i, mean_p = box(guide, r), box(src, r)
    cov = box(guide * src, r) - mean_i * mean_p
    var = box(guide * guide, r) - mean_i * mean_i
    a = cov / (var + eps)
    b = mean_p - a * mean_i
    return box(a, r) * guide + box(b, r)


def features(rgb):
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = 0.299 * R + 0.587 * G + 0.114 * B
    tex = np.sqrt(np.clip(box(lum * lum, 2) - box(lum, 2) ** 2, 0, None))
    return np.stack([R, G, B, lum, G - (R + B) / 2, B - G, R - G, tex,
                     box(R, 3), box(G, 3), box(B, 3)], axis=-1)


def person_mask(rgb):
    h, w = rgb.shape[:2]
    img = Image.new("L", (w, h), 0)
    ImageDraw.Draw(img).polygon(OUTLINE, fill=255)
    inside = np.asarray(img) > 0
    dist_in = ndimage.distance_transform_edt(inside)
    dist_out = ndimage.distance_transform_edt(~inside)
    sure_fg = dist_in > BAND
    sure_bg = dist_out > BAND
    band = ~(sure_fg | sure_bg)

    # Learn from decided pixels close to the edge, where the colours matter.
    near = (dist_in < 60) & (dist_out < 60)
    feats = features(rgb)
    rng = np.random.default_rng(7)
    fg_idx = np.flatnonzero((sure_fg & near).ravel())
    bg_idx = np.flatnonzero((sure_bg & near).ravel())
    n = min(len(fg_idx), len(bg_idx), 40000)
    pick = np.concatenate([rng.choice(fg_idx, n, replace=False), rng.choice(bg_idx, n, replace=False)])
    X = feats.reshape(-1, feats.shape[-1])
    y = np.concatenate([np.ones(n), np.zeros(n)])
    clf = RandomForestClassifier(n_estimators=80, max_depth=16, min_samples_leaf=4, n_jobs=-1, random_state=7)
    clf.fit(X[pick], y)

    alpha = sure_fg.astype(np.float32)
    band_idx = np.flatnonzero(band.ravel())
    alpha.ravel()[band_idx] = clf.predict_proba(X[band_idx])[:, 1]
    # Clean the band: drop specks, then snap to the photo's edges.
    alpha = ndimage.median_filter(alpha, size=3)
    lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    alpha = guided_filter(lum.astype(np.float64), alpha.astype(np.float64), 4, 2e-3)
    alpha = smoothstep(0.3, 0.7, alpha)
    alpha[sure_bg] = 0
    alpha[sure_fg] = 1
    # One piece, no holes.
    solid = alpha > 0.5
    lab, k = ndimage.label(solid)
    solid = lab == (1 + np.argmax(ndimage.sum(solid, lab, range(1, k + 1))))
    alpha = np.where(ndimage.binary_dilation(solid, iterations=2), alpha, 0)
    return alpha.astype(np.float32)


def ellipse(xs, ys, e):
    return 1 - ((xs - e["cx"]) / e["rx"]) ** 2 - ((ys - e["cy"]) / e["ry"]) ** 2


def main():
    photo = Image.open(SRC).convert("RGB")
    full = np.asarray(photo, dtype=np.float32) / 255.0
    x0, y0, x1, y1 = CROP
    h, w = y1 - y0, x1 - x0

    mask = person_mask(full)[y0:y1, x0:x1]
    mask = ndimage.gaussian_filter(mask, 0.8)

    rgb = full[y0:y1, x0:x1]
    lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    ys, xs = np.mgrid[y0:y1, x0:x1].astype(np.float32)

    # Brightness: the photo's own tones, stretched over the person, with a
    # little local contrast so folds, buttons and hair curls read as dots.
    lum = lum + 0.7 * (lum - ndimage.gaussian_filter(lum, 2.5))
    lum = lum + 0.35 * (lum - ndimage.gaussian_filter(lum, 12.0))
    inside = lum[mask > 0.5]
    lo, hi = np.percentile(inside, 0.5), np.percentile(inside, 99.7)
    lum = np.clip((lum - lo) / (hi - lo), 0, 1)
    # Lift the black shirt just enough to hold its shape.
    lum = 0.06 + 0.94 * lum ** 0.8

    # Depth: head and hand ellipsoids, neck and torso, then smoothed.
    hd = ellipse(xs, ys, HEAD)
    head = np.where(hd > 0, 0.45 + 0.5 * np.sqrt(np.clip(hd, 0, 1)), 0)
    hn = ellipse(xs, ys, HAND)
    hand = np.where(hn > 0, 0.55 + 0.4 * np.sqrt(np.clip(hn, 0, 1)), 0)
    nd = 1 - ((xs - NECK["cx"]) / NECK["rx"]) ** 2
    neck = np.where((nd > 0) & (ys > NECK["y0"]) & (ys < NECK["y1"]), 0.4 + 0.2 * np.sqrt(np.clip(nd, 0, 1)), 0)
    td = 1 - ((xs - TORSO["cx"]) / TORSO["rx"]) ** 2
    torso = np.where(ys > TORSO["y0"], 0.18 + 0.32 * np.sqrt(np.clip(td, 0, 1)), 0)
    depth = np.maximum.reduce([head, hand, neck, torso])
    depth = ndimage.gaussian_filter(depth, 6.0)
    depth = np.clip(depth + 0.05 * (lum - 0.5), 0, 1)

    # Fade the bottom of the body out.
    v = (ys - y0) / h
    mask = mask * (1 - smoothstep(0.72, 0.98, v))

    out_h = round(OUT_W * h / w)

    def resize(a):
        img = Image.fromarray(np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8), "L")
        return img.resize((OUT_W, out_h), Image.LANCZOS)

    packed = Image.merge("RGB", (resize(lum), resize(depth), resize(mask)))
    packed.save(OUT, optimize=True)
    face_x = (HEAD["cx"] - (x0 + x1) / 2) / h
    print(f"wrote {OUT} ({OUT_W}x{out_h}); FACE_X = {face_x:.3f}")


if __name__ == "__main__":
    main()
