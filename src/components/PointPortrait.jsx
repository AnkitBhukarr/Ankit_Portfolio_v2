import React, { useEffect, useRef } from "react";

// The home-page portrait: tens of thousands of light points drawn with raw
// WebGL2. The points come from /hero/portrait-map.png (see
// scripts/portrait-map.py): R = brightness, G = depth, B = mask.
//
// The points fly in from a loose cloud once, top of the head first, then the
// portrait holds the photo's shape. Moving the pointer through it sweeps the
// nearby points along the pointer's path; they spring back into place with a
// small wobble. The pointer also warms the points around it, and a click or
// tap sends a ripple out. Nothing is drawn while nothing moves.
//
// Each draw is two passes: a sparse set of large, soft, background-coloured
// points that fill the silhouette, so the figure hides the wordmark behind
// it, then the light points on top. Without WebGL2 the points are drawn once,
// still, on a 2D canvas.

export const PORTRAIT_MAP = "/hero/portrait-map.png";

// Where the face sits in model space (model height is 1, y up, x centred).
const FACE_X = -0.075;
// uAssemble value at which every point has landed (see the vertex shader).
const ASSEMBLED = 1.4;
const ASSEMBLE_SECONDS = 2.0;

// Pointer trail: the last TRAIL places the pointer passed, in model units.
const TRAIL = 64;
const TRAIL_RADIUS = 0.09; // reach of each trail sample
const TRAIL_SPACING = 0.025; // pointer travel between samples
const DRAG = 1.8; // how far points are carried, per unit of pointer travel
const MAX_DRAG = 0.22;
const TRAIL_LIFE = 2.2; // seconds
// A swept point eases out over ~60 ms, then springs home (~25% overshoot).
const SPRING_W = 5.0;
const SPRING_Z = 0.4;
const SPRING_WD = SPRING_W * Math.sqrt(1 - SPRING_Z * SPRING_Z);
function sweep(age) {
  const settle = Math.exp(-SPRING_Z * SPRING_W * age)
    * (Math.cos(SPRING_WD * age) + ((SPRING_Z * SPRING_W) / SPRING_WD) * Math.sin(SPRING_WD * age));
  return settle * (1 - Math.exp(-age * 25));
}
const GLOW_RADIUS = 0.15;
const RIPPLE_LIFE = 2.5;

const VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec4 aData;
uniform float uAssemble;
uniform float uScale;
uniform vec2 uOffset;
uniform float uAspect;
uniform float uPointSize;
uniform float uDepth;
uniform float uSil;
uniform float uSilSize;
uniform vec4 uTrail[${TRAIL}]; // xy: where the pointer passed; zw: how far to carry points from there now
uniform int uTrailN;
uniform float uTrailK; // 1 / (2 r^2)
uniform vec2 uMouse;
uniform float uGlow;
uniform vec3 uRipple; // xy, start time
uniform float uTime;
out float vAlpha;
out float vWarm;

void main() {
  vec3 p = vec3(aPos.xy, (aPos.z - 0.5) * uDepth);

  // Assemble out of a loose cloud, top of the head first.
  float delay = aData.y * 0.4 + (0.5 - aPos.y) * 0.35;
  float t = clamp((uAssemble - delay) / 0.6, 0.0, 1.0);
  t = 1.0 - pow(1.0 - t, 3.0);
  vec3 from = vec3((aData.z - 0.5) * 2.8, (aData.w - 0.5) * 1.6 + 0.15, (aData.y - 0.5) * 1.6);
  p = mix(from, p, t);

  // Pointer trail: carry points along where the pointer went.
  vec2 drag = vec2(0.0);
  for (int i = 0; i < ${TRAIL}; i++) {
    if (i >= uTrailN) break;
    vec4 s = uTrail[i];
    vec2 d = aPos.xy - s.xy;
    drag += s.zw * exp(-dot(d, d) * uTrailK);
  }
  float dl = length(drag);
  if (dl > ${MAX_DRAG.toFixed(3)}) drag *= ${MAX_DRAG.toFixed(3)} / dl;
  p.xy += drag;

  // Click or tap ripple.
  float rt = uTime - uRipple.z;
  float rd = length(aPos.xy - uRipple.xy);
  float q = (rd - rt * 0.7) * 15.0; // GLSL pow() is undefined for negative bases
  float ring = exp(-q * q) * exp(-rt * 1.6) * step(0.0, rt);
  p.xy += ((aPos.xy - uRipple.xy) / max(rd, 1e-4)) * ring * 0.05;

  float persp = 2.4 / (2.4 - p.z);
  vec2 clip = p.xy * persp * uScale + uOffset;
  gl_Position = vec4(clip.x / uAspect, clip.y, 0.0, 1.0);

  if (uSil > 0.5) {
    // Silhouette pass: aData.x is the mask; fade in as the points arrive.
    vAlpha = aData.x * t * t;
    vWarm = 0.0;
    gl_PointSize = uSilSize * persp;
  } else {
    // A little brighter towards the camera (face and hand), and lit up near
    // the pointer, while being swept, and in the ripple.
    float b = aData.x * (0.7 + 0.4 * clamp(aPos.z, 0.0, 1.0));
    float near = (1.0 - smoothstep(0.0, ${GLOW_RADIUS.toFixed(3)}, length(aPos.xy - uMouse))) * uGlow;
    float moving = min(dl * 9.0, 1.0);
    b += near * 0.6 * (0.3 + aData.x) + moving * 0.5 + ring * 1.0;
    vAlpha = b * mix(0.2, 1.0, t);
    vWarm = max(near * 0.8, moving * 0.8);
    gl_PointSize = uPointSize * persp * (0.7 + 0.6 * aData.x);
  }
}`;

const FRAG = `#version 300 es
precision mediump float;
in float vAlpha;
in float vWarm;
uniform float uGain;
uniform highp float uSil; // shared with the vertex shader, so same precision
uniform vec3 uBg;
out vec4 outColor;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  if (uSil > 0.5) {
    float s = (1.0 - smoothstep(0.15, 0.5, r)) * vAlpha;
    outColor = vec4(uBg * s, s);
    return;
  }
  float a = (1.0 - smoothstep(0.1, 0.5, r)) * vAlpha * uGain;
  // Warm towards the accent orange near the pointer.
  vec3 ink = mix(vec3(0.93, 0.92, 0.88), vec3(1.0, 0.45, 0.25), clamp(vWarm, 0.0, 1.0) * 0.6);
  outColor = vec4(ink * a, a);
}`;

function loadImageData(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      resolve(ctx.getImageData(0, 0, c.width, c.height));
    };
    img.onerror = reject;
    img.src = url;
  });
}

// Turn the packed map into point attributes: position (x, y, depth) and
// data (brightness, three random numbers).
function buildPoints({ width: W, height: H, data }, target) {
  const n = W * H;
  const prob = new Float32Array(n);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const L = data[i * 4] / 255;
    const M = data[i * 4 + 2] / 255;
    const p = M * (0.03 + 0.97 * Math.pow(L, 1.25));
    prob[i] = p;
    sum += p;
  }
  const k = target / sum;
  const counts = new Uint8Array(n);
  let total = 0;
  for (let i = 0; i < n; i++) {
    const c = Math.min(255, Math.floor(prob[i] * k + Math.random()));
    counts[i] = c;
    total += c;
  }
  const aspect = W / H;
  const pos = new Float32Array(total * 3);
  const dat = new Float32Array(total * 4);
  let j = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const c = counts[i];
      if (!c) continue;
      const L = data[i * 4] / 255;
      const Z = data[i * 4 + 1] / 255;
      for (let m = 0; m < c; m++) {
        pos[j * 3] = ((x + Math.random()) / W - 0.5) * aspect;
        pos[j * 3 + 1] = 0.5 - (y + Math.random()) / H;
        pos[j * 3 + 2] = Z + (Math.random() - 0.5) * 0.02;
        dat[j * 4] = Math.min(1, L * (0.8 + 0.4 * Math.random()) + 0.12);
        dat[j * 4 + 1] = Math.random();
        dat[j * 4 + 2] = Math.random();
        dat[j * 4 + 3] = Math.random();
        j++;
      }
    }
  }
  return { pos, dat, count: total, aspect };
}

// The silhouette: one jittered point every `step` map pixels inside the
// mask, carrying the mask value as its strength.
function buildSilhouette({ width: W, height: H, data }, step) {
  const aspect = W / H;
  const pos = [];
  const dat = [];
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      const i = y * W + x;
      const M = data[i * 4 + 2] / 255;
      if (M < 0.2) continue;
      pos.push(((x + Math.random() * step) / W - 0.5) * aspect, 0.5 - (y + Math.random() * step) / H, data[i * 4 + 1] / 255);
      dat.push(M, Math.random(), Math.random(), Math.random());
    }
  }
  return { pos: new Float32Array(pos), dat: new Float32Array(dat), count: pos.length / 3, mapH: H, step };
}

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(log || "shader compile failed");
  }
  return s;
}

function makeProgram(gl) {
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) || "program link failed");
  }
  return prog;
}

// Fit the model (height 1) into the canvas: bottom-anchored, face centred.
function layout(cssW, cssH, heightFrac) {
  const aspect = cssW / cssH;
  const scale = 2 * heightFrac;
  return { aspect, scale, offset: [-FACE_X * scale, -1 + 0.5 * scale] };
}

// Point size (CSS px) and brightness of the light points.
const POINT_SIZE = (small) => (small ? 1.7 : 1.5);
const GAIN = (small) => (small ? 0.5 : 0.4);

// On narrow screens the figure may not fit by height: let it spill past the
// sides a little (the shoulder and the raised elbow), no more.
const MAX_SPILL = 1.4;
function fitHeight(rect, pts, heightFrac) {
  return Math.min(heightFrac, ((rect.width / rect.height) / pts.aspect) * MAX_SPILL);
}

// onInteractive(true) is called once the pointer effects are live (WebGL2 and
// motion allowed), so the page can say so.
export default function PointPortrait({ start = true, heightFrac = 0.96, className = "", onInteractive }) {
  const canvasRef = useRef(null);
  const startRef = useRef(start);
  const kickRef = useRef(() => {});
  const interactiveRef = useRef(onInteractive);
  startRef.current = start;
  interactiveRef.current = onInteractive;

  useEffect(() => {
    kickRef.current();
  }, [start]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4;
    const target = small ? 70000 : 140000;

    let disposed = false;
    let cleanup = () => {};

    loadImageData(PORTRAIT_MAP)
      .then((img) => {
        if (disposed) return;
        const pts = buildPoints(img, target);
        pts.small = small;
        pts.sil = buildSilhouette(img, small ? 3 : 2);
        const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
        if (!gl) {
          drawFallback(canvas, pts, heightFrac);
          const ro = new ResizeObserver(() => drawFallback(canvas, pts, heightFrac));
          ro.observe(canvas);
          cleanup = () => ro.disconnect();
          return;
        }
        cleanup = runGL(gl, canvas, pts);
      })
      .catch((err) => console.warn("PointPortrait:", err));

    function runGL(gl, canvas, pts) {
      const prog = makeProgram(gl);
      gl.useProgram(prog);
      const buffers = [];
      const makeVao = (pos, dat) => {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        const posBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        const datBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, datBuf);
        gl.bufferData(gl.ARRAY_BUFFER, dat, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
        buffers.push(posBuf, datBuf);
        return vao;
      };
      const vao = makeVao(pts.pos, pts.dat);
      const silVao = makeVao(pts.sil.pos, pts.sil.dat);
      gl.bindVertexArray(null);

      const U = {};
      ["uAssemble", "uScale", "uOffset", "uAspect", "uPointSize", "uDepth", "uSil", "uSilSize", "uGain", "uBg",
        "uTrail", "uTrailN", "uTrailK", "uMouse", "uGlow", "uRipple", "uTime"]
        .forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

      // The silhouette is painted in the page background colour.
      const bgHex = pageBg();
      const bg = /^#([0-9a-f]{6})$/i.test(bgHex)
        ? [0, 2, 4].map((k) => parseInt(bgHex.slice(1 + k, 3 + k), 16) / 255)
        : [0.027, 0.027, 0.027];

      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.clearColor(0, 0, 0, 0);

      let dpr = 1;
      let L = layout(1, 1, heightFrac);
      let raf = 0;
      let visible = true;
      let assembleStart = null;

      // Pointer state, in model units.
      const now = () => performance.now() / 1000;
      const trail = []; // { x, y, vx, vy, t }
      const trailBuf = new Float32Array(TRAIL * 4);
      let last = null; // last place a trail sample was taken
      let mouse = [10, 10];
      let glow = 0;
      let glowTarget = 0;
      let ripple = [0, 0, -100];

      const resize = () => {
        const r = canvas.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(r.width * dpr));
        const h = Math.max(1, Math.round(r.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl.viewport(0, 0, w, h);
        L = layout(r.width, r.height, fitHeight(r, pts, heightFrac));
      };

      const assembleNow = () => {
        if (reduced) return ASSEMBLED;
        if (assembleStart === null) return 0;
        return Math.min(ASSEMBLED, (performance.now() / 1000 - assembleStart) / ASSEMBLE_SECONDS);
      };

      const draw = (assemble, t) => {
        // Trail samples, each scaled by how far along its spring it is.
        while (trail.length && t - trail[0].t > TRAIL_LIFE) trail.shift();
        trail.forEach((s, i) => {
          const k = sweep(t - s.t);
          trailBuf.set([s.x, s.y, s.vx * k, s.vy * k], i * 4);
        });
        gl.uniform4fv(U.uTrail, trailBuf);
        gl.uniform1i(U.uTrailN, trail.length);
        gl.uniform1f(U.uTrailK, 1 / (2 * TRAIL_RADIUS * TRAIL_RADIUS));
        gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
        gl.uniform1f(U.uGlow, glow);
        gl.uniform3f(U.uRipple, ripple[0], ripple[1], ripple[2]);
        gl.uniform1f(U.uTime, t);

        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.uAssemble, assemble);
        gl.uniform1f(U.uScale, L.scale);
        gl.uniform2f(U.uOffset, L.offset[0], L.offset[1]);
        gl.uniform1f(U.uAspect, L.aspect);
        gl.uniform1f(U.uPointSize, POINT_SIZE(small) * dpr);
        // Flat at rest, so the figure keeps the photo's proportions; depth
        // only shows while the points fly in.
        gl.uniform1f(U.uDepth, 0.0);
        gl.uniform1f(U.uGain, GAIN(small));
        gl.uniform3f(U.uBg, bg[0], bg[1], bg[2]);

        // Pass 1: the silhouette, so the figure covers what is behind it.
        // Point size: about three times the spacing of the silhouette grid.
        const mapPx = (L.scale * (canvas.height / 2)) / pts.sil.mapH;
        gl.uniform1f(U.uSil, 1);
        gl.uniform1f(U.uSilSize, Math.max(4, mapPx * pts.sil.step * 3));
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindVertexArray(silVao);
        gl.drawArrays(gl.POINTS, 0, pts.sil.count);

        // Pass 2: the light points, added on top.
        gl.uniform1f(U.uSil, 0);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.POINTS, 0, pts.count);
      };

      // Animate only while something moves: the points flying in, a swept
      // trail settling, the glow fading, a ripple. Otherwise draw nothing.
      let lastFrame = now();
      function frame() {
        raf = 0;
        if (disposed) return;
        const t = now();
        const dt = Math.min(0.05, t - lastFrame);
        lastFrame = t;
        if (startRef.current && assembleStart === null) assembleStart = t;
        const a = assembleNow();
        glow += (glowTarget - glow) * (1 - Math.exp(-dt * 6));
        if (Math.abs(glowTarget - glow) < 0.004) glow = glowTarget;
        draw(a, t);
        const busy = (startRef.current && a < ASSEMBLED) || trail.length > 0
          || glow !== glowTarget || t - ripple[2] < RIPPLE_LIFE;
        if (busy && visible) raf = requestAnimationFrame(frame);
      }
      const kick = () => {
        if (!raf && !disposed) raf = requestAnimationFrame(frame);
      };
      kickRef.current = kick;

      resize();
      const ro = new ResizeObserver(() => {
        resize();
        kick();
      });
      ro.observe(canvas);
      const io = new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible) kick();
      });
      io.observe(canvas);
      kick();

      // Pointer: screen position to model units (the inverse of layout()).
      const toModel = (x, y) => {
        const r = canvas.getBoundingClientRect();
        const nx = ((x - r.left) / r.width) * 2 - 1;
        const ny = 1 - ((y - r.top) / r.height) * 2;
        return [(nx * L.aspect - L.offset[0]) / L.scale, (ny - L.offset[1]) / L.scale];
      };
      const isInside = (e) => {
        const r = canvas.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      };
      const onMove = (e) => {
        if (e.pointerType === "touch") return; // touch scrolls the page; taps ripple instead
        if (!isInside(e)) {
          last = null;
          if (glowTarget) {
            glowTarget = 0;
            kick();
          }
          return;
        }
        const m = toModel(e.clientX, e.clientY);
        const t = now();
        mouse = m;
        glowTarget = 1;
        if (!last) last = { x: m[0], y: m[1] };
        const dx = m[0] - last.x;
        const dy = m[1] - last.y;
        const dist = Math.hypot(dx, dy);
        if (dist >= TRAIL_SPACING) {
          // Long jumps (fast flicks) are split so the sweep stays even.
          const steps = Math.min(8, Math.ceil(dist / TRAIL_SPACING));
          for (let i = 1; i <= steps; i++) {
            trail.push({
              x: last.x + (dx * (i - 0.5)) / steps,
              y: last.y + (dy * (i - 0.5)) / steps,
              vx: (dx / steps) * DRAG,
              vy: (dy / steps) * DRAG,
              t,
            });
          }
          while (trail.length > TRAIL) trail.shift();
          last = { x: m[0], y: m[1] };
        }
        kick();
      };
      const onDown = (e) => {
        if (!isInside(e)) return;
        const m = toModel(e.clientX, e.clientY);
        ripple = [m[0], m[1], now()];
        kick();
      };
      const onLeave = () => {
        last = null;
        glowTarget = 0;
        kick();
      };
      if (!reduced) {
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onDown, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
        if (interactiveRef.current) interactiveRef.current(true);
      }

      const onLost = (e) => {
        e.preventDefault();
        cancelAnimationFrame(raf);
        raf = 0;
        disposed = true;
      };
      canvas.addEventListener("webglcontextlost", onLost);

      return () => {
        cancelAnimationFrame(raf);
        raf = 0;
        kickRef.current = () => {};
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onDown);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        canvas.removeEventListener("webglcontextlost", onLost);
        buffers.forEach((b) => gl.deleteBuffer(b));
        gl.deleteVertexArray(vao);
        gl.deleteVertexArray(silVao);
        gl.deleteProgram(prog);
      };
    }

    return () => {
      disposed = true;
      cleanup();
    };
  }, [heightFrac]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}

// The page background, which the silhouette is painted in.
function pageBg() {
  return getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#070707";
}

// Static version for browsers without WebGL2: the same two passes, drawn
// once on a 2D canvas.
function drawFallback(canvas, pts, heightFrac) {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const L = layout(r.width, r.height, fitHeight(r, pts, heightFrac));
  const toPx = (pos, i) => [
    (((pos[i * 3] * L.scale + L.offset[0]) / L.aspect + 1) / 2) * canvas.width,
    ((1 - (pos[i * 3 + 1] * L.scale + L.offset[1])) / 2) * canvas.height,
  ];
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const sil = pts.sil;
  const rad = Math.max(2, ((L.scale * canvas.height) / 2 / sil.mapH) * sil.step * 1.2);
  ctx.fillStyle = pageBg();
  for (let i = 0; i < sil.count; i++) {
    const [px, py] = toPx(sil.pos, i);
    ctx.globalAlpha = Math.min(1, sil.dat[i * 4] * 0.6);
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Light points, added together like the WebGL pass. A square carries
  // about a third of the light of the shader's soft round sprite.
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = "#ecebe5";
  const gain = GAIN(pts.small) * 0.33;
  for (let i = 0; i < pts.count; i++) {
    const [px, py] = toPx(pts.pos, i);
    const b = pts.dat[i * 4];
    const z = Math.min(1, Math.max(0, pts.pos[i * 3 + 2]));
    const size = POINT_SIZE(pts.small) * dpr * (0.7 + 0.6 * b);
    ctx.globalAlpha = Math.min(1, b * (0.7 + 0.4 * z) * gain);
    ctx.fillRect(px - size / 2, py - size / 2, size, size);
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
}
