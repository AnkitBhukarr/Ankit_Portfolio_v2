import React from "react";
import { Link } from "react-router-dom";
import { PAGES, PROFILE, SOCIALS } from "../data/profile";
import { RevealText, useLocalTime } from "./Motion";

export default function Footer() {
  const time = useLocalTime();
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-cta">
          <p className="label"><span className="dot" />Got an internship, a project or a bug that won’t die?</p>
          <a href={`mailto:${PROFILE.email}`} className="footer-big display" data-cursor="Write">
            <RevealText text="Let’s build" className="footer-line" />
            <RevealText text="something real." className="footer-line serif-italic" delay={0.15} />
          </a>
        </div>

        <div className="footer-grid">
          <div>
            <p className="label">Contact</p>
            <a href={`mailto:${PROFILE.email}`} className="link-line">{PROFILE.email}</a>
            <a href={`tel:${PROFILE.phone.replace(/\s/g, "")}`} className="link-line">{PROFILE.phone}</a>
          </div>
          <div>
            <p className="label">Elsewhere</p>
            {SOCIALS.slice(0, 5).map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="link-line">
                {s.label} <span className="muted">↗</span>
              </a>
            ))}
          </div>
          <div>
            <p className="label">Index</p>
            {PAGES.map((p) => (
              <Link key={p.to} to={p.to} className="link-line">{p.label}</Link>
            ))}
          </div>
          <div>
            <p className="label">Local time</p>
            <p className="footer-time serif">{time}</p>
            <p className="muted">{PROFILE.campus.name}, India</p>
          </div>
        </div>

        <div className="footer-bar mono">
          <span>© {year} {PROFILE.name}</span>
          <span className="muted">Built with React, WebGL2 &amp; Framer Motion</span>
          <button
            className="link-line"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
