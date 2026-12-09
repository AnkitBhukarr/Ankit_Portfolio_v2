import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const EASE = [0.2, 0.7, 0.1, 1];

// Cover for projects without a screenshot: the title set in the display face.
export function ProjectCover({ project, className = "" }) {
  return (
    <div className={`pcover ${className}`} aria-hidden="true">
      <span className="pcover-title display">{project.title}</span>
      <span className="pcover-meta mono">{project.tagline}</span>
    </div>
  );
}

// Editorial list of projects. On mouse devices a preview of the hovered
// project floats with the cursor; on touch screens each row shows its image.
export default function ProjectIndex({ projects, detailed = false, startIndex = 1 }) {
  const [active, setActive] = useState(null);
  const preview = useRef(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return undefined;
    let raf = 0;
    const move = (e) => {
      pos.current.tx = e.clientX;
      pos.current.ty = e.clientY;
    };
    const loop = () => {
      const p = pos.current;
      p.x += (p.tx - p.x) * 0.14;
      p.y += (p.ty - p.y) * 0.14;
      if (preview.current) {
        const tilt = Math.max(-8, Math.min(8, (p.tx - p.x) * 0.05));
        preview.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${tilt}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className={`pindex${detailed ? " is-detailed" : ""}`} onPointerLeave={() => setActive(null)}>
      {projects.map((p, i) => {
        const main = p.live || p.code;
        return (
          <motion.article
            key={p.title}
            className={`prow${active === i ? " is-active" : ""}`}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -6% 0px" }}
            transition={{ duration: 0.8, ease: EASE, delay: Math.min(i, 5) * 0.06 }}
          >
            <span className="prow-num mono">{String(i + startIndex).padStart(2, "0")}</span>
            <div className="prow-main">
              <h3 className="prow-title display">
                {main ? (
                  <a href={main} target="_blank" rel="noreferrer" className="prow-link" data-cursor={p.live ? "Visit" : "Code"}>
                    {p.title}
                  </a>
                ) : (
                  p.title
                )}
              </h3>
              <p className="prow-tagline">{p.tagline}</p>
              {detailed && <p className="prow-desc">{p.desc}</p>}
              {detailed && (
                <div className="prow-thumb">
                  {p.ss ? <img src={p.ss} alt={`${p.title} screenshot`} loading="lazy" /> : <ProjectCover project={p} />}
                </div>
              )}
            </div>
            <div className="prow-tech">
              {(detailed ? p.tech : p.tech.slice(0, 3)).map((t) => (
                <span key={t} className="tag">{t}</span>
              ))}
            </div>
            <div className="prow-end mono">
              <span className="prow-year">{p.year || "—"}</span>
              {detailed ? (
                <span className="prow-links">
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noreferrer" className="link-line">Live ↗</a>
                  )}
                  {p.code && (
                    <a href={p.code} target="_blank" rel="noreferrer" className="link-line">Code ↗</a>
                  )}
                </span>
              ) : (
                <span className="prow-arrow" aria-hidden="true">↗</span>
              )}
            </div>
          </motion.article>
        );
      })}

      <div ref={preview} className={`ppreview${active != null ? " is-on" : ""}`} aria-hidden="true">
        <div className="ppreview-inner">
          {projects.map((p, i) => (
            <div key={p.title} className={`ppreview-slide${active === i ? " is-on" : ""}`}>
              {p.ss ? <img src={p.ss} alt="" /> : <ProjectCover project={p} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
