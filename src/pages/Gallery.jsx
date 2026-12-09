import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import PageHeader from "../components/PageHeader";

const IMAGES = {
  personal: [
    {
      id: 1,
      caption: "Lost in the beauty of the misty forest 🌲🌫️",
      photos: ["/gallery/ankit.jpg", "/gallery/ankit2.jpg"],
    },
    {
      id: 2,
      caption:
        "Weekend getaway to clear my head 🌄 Sometimes inspiration strikes when you’re away from the screen.",
      photos: ["/gallery/bir.jpg", "/gallery/bir2.jpg"],
    },
  ],
  projects: [
    {
      id: 1,
      caption:
        "It’s an AI-powered tool that understands what someone might be feeling based on their words.",
      photos: ["/gallery/m.png", "/gallery/m2.jpeg"],
    },
    {
      id: 2,
      caption: "📂ProfileX - Smart Data Profiler + Preprocessor",
      photos: ["/gallery/profilex.jpeg", "/gallery/profilex2.jpeg", "/gallery/profilex3.jpeg", "/gallery/profilex4.jpeg"],
    },
  ],
  achievements: [
    {
      id: 1,
      caption: "Solved 1000 LeetCode questions 🏆!",
      photos: ["/gallery/leet.png"],
    },
    {
      id: 2,
      caption: "Technical Lead at SCET AI Club 🤖",
      photos: [], // add "/gallery/techlead.png" here once the photo is in public/gallery
    },
  ],
};

const TABS = ["personal", "projects", "achievements"];
const EASE = [0.2, 0.7, 0.1, 1];

export default function Gallery() {
  const [tab, setTab] = useState("personal");
  const [zoom, setZoom] = useState(null); // { post, index }

  const close = () => setZoom(null);
  const step = (d) =>
    setZoom((z) => z && { ...z, index: (z.index + d + z.post.photos.length) % z.post.photos.length });

  useEffect(() => {
    if (!zoom) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  const total = Object.values(IMAGES).reduce((n, posts) => n + posts.reduce((m, p) => m + p.photos.length, 0), 0);

  return (
    <>
      <PageHeader title="Gallery" meta={`${total} photos`} lead="Places, projects and small wins, off the screen and on it.">
        <div className="filters mono" role="tablist" aria-label="Gallery sections">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className={`filter${tab === t ? " is-active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t} <sup>{IMAGES[t].length}</sup>
            </button>
          ))}
        </div>
      </PageHeader>

      <section className="wrap page-body">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            className="gallery"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {IMAGES[tab].map((post, pi) => (
              <article key={post.id} className="gpost">
                <div className="gpost-head">
                  <span className="mono muted">{String(pi + 1).padStart(2, "0")}</span>
                  <p className="gpost-caption serif">{post.caption}</p>
                </div>
                {post.photos.length > 0 ? (
                  <div className={`gpost-grid n${Math.min(post.photos.length, 4)}`}>
                    {post.photos.map((src, i) => (
                      <button
                        key={src}
                        className="gphoto"
                        onClick={() => setZoom({ post, index: i })}
                        data-cursor="View"
                        aria-label={`Open photo ${i + 1} of ${post.photos.length}`}
                      >
                        <img src={src} alt={post.caption} loading="lazy" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="label">Photo coming soon</p>
                )}
              </article>
            ))}
          </motion.div>
        </AnimatePresence>
      </section>

      <AnimatePresence>
        {zoom && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <motion.img
              key={zoom.post.photos[zoom.index]}
              src={zoom.post.photos[zoom.index]}
              alt={zoom.post.caption}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            />
            <p className="lightbox-meta mono">
              {zoom.index + 1} / {zoom.post.photos.length}
            </p>
            {zoom.post.photos.length > 1 && (
              <>
                <button className="lightbox-btn left" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous photo">
                  <ChevronLeft size={28} />
                </button>
                <button className="lightbox-btn right" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next photo">
                  <ChevronRight size={28} />
                </button>
              </>
            )}
            <button className="lightbox-close" onClick={close} aria-label="Close">
              <X size={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
