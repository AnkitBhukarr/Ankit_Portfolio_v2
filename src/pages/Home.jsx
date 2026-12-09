import React, { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import PointPortrait from "../components/PointPortrait";
import ProjectIndex from "../components/ProjectIndex";
import { useIntroDone } from "../components/intro";
import { CountUp, Marquee, Reveal, RevealText, ScrollWords, useLocalTime } from "../components/Motion";
import { PROFILE } from "../data/profile";
import { PROJECTS } from "../data/projects";
import { STATS, SKILLS } from "../data/resume";

const EASE = [0.2, 0.7, 0.1, 1];

const TICKER = [
  "Full-stack", "Backend systems", "TypeScript", "Node.js", "React", "MongoDB",
  "Google Cloud", "REST APIs", "Concurrency-safe", "Tested in CI", "C++ & DSA",
];

const CAPABILITIES = [
  {
    title: "Backend",
    text: "REST APIs that validate everything, retry safely and survive a crash mid-request.",
    items: SKILLS["Backend & Databases"],
  },
  {
    title: "Frontend",
    text: "Fast, accessible interfaces with a clear state model and motion that means something.",
    items: SKILLS.Frontend,
  },
  {
    title: "Reliability",
    text: "Integration, regression and browser tests run in CI before anything ships.",
    items: [...SKILLS.Testing, "GitHub Actions", "Docker"],
  },
];

// Scales a single word so it spans its container exactly.
function FitWord({ text, className }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const fit = () => {
      const parent = el.parentElement;
      el.style.fontSize = "100px";
      const w = el.scrollWidth;
      if (w > 0) el.style.fontSize = `${(100 * parent.clientWidth) / w}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el.parentElement);
    if (document.fonts) document.fonts.ready.then(fit);
    return () => ro.disconnect();
  }, [text]);
  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}

function Hero() {
  const introDone = useIntroDone();
  const time = useLocalTime();
  const fine = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
  const [interactive, setInteractive] = useState(false);
  const d = introDone ? 0.2 : 0;

  return (
    <section className="hero">
      <h1 className="hero-word wrap">
        <span className="sr-only">{PROFILE.first} </span>
        <motion.span
          className="hero-word-inner"
          initial={{ y: "35%", opacity: 0 }}
          animate={introDone ? { y: "0%", opacity: 1 } : {}}
          transition={{ duration: 1.3, ease: EASE, delay: d }}
        >
          <FitWord text={PROFILE.last.toUpperCase()} className="display hero-word-text" />
        </motion.span>
      </h1>

      <PointPortrait start={introDone} className="hero-canvas" onInteractive={setInteractive} />

      <motion.div
        className="hero-ui wrap"
        initial={{ opacity: 0 }}
        animate={introDone ? { opacity: 1 } : {}}
        transition={{ duration: 1, delay: d + 0.9 }}
      >
        <div className="hero-left">
          <p className="label"><span className="dot" />Available for internships</p>
          <p className="hero-role serif">
            Full-stack &amp; <em>backend</em>
            <br />
            developer
          </p>
          <p className="label">{PROFILE.study}</p>
        </div>

        <div className="hero-center label">
          <span className="hero-scroll-line" aria-hidden="true" />
          Scroll
        </div>

        <div className="hero-right label">
          {interactive && (
            <p className="hero-hint">{fine ? "Move through the dots · Click to ripple" : "Tap the dots"}</p>
          )}
          <p>{PROFILE.campus.name}</p>
          <p>{PROFILE.campus.coords}</p>
          <p>{time}</p>
        </div>
      </motion.div>
    </section>
  );
}

export default function Home() {
  const featured = PROJECTS.filter((p) => p.featured);
  return (
    <>
      <Hero />

      <Marquee items={TICKER} />

      <section className="section wrap home-intro">
        <p className="label">(About)</p>
        <div>
          <ScrollWords
            className="statement serif"
            text="I’m Ankit, a third-year ECE student at NIT Hamirpur. I build full-stack and backend systems that hold up under retries, crashes and real users — from an AI interview coach to a campus marketplace."
          />
          <Reveal className="home-intro-actions">
            <Link to="/about" className="btn">More about me <span className="arrow">↗</span></Link>
            <Link to="/resume" className="btn">Resume <span className="arrow">↗</span></Link>
          </Reveal>
        </div>
      </section>

      <section className="wrap stats" aria-label="In numbers">
        {STATS.map((s, i) => (
          <Reveal key={s.label} className="stat" delay={i * 0.08}>
            <p className="stat-num display">
              <CountUp value={s.value} suffix={s.suffix} />
            </p>
            <p className="label">{s.label}</p>
          </Reveal>
        ))}
      </section>

      <section className="section wrap">
        <div className="section-head">
          <p className="label">(02) — Selected work</p>
          <RevealText as="h2" className="display section-title" text="Things I’ve shipped" />
          <Link to="/projects" className="btn">All projects <span className="arrow">↗</span></Link>
        </div>
        <ProjectIndex projects={featured} />
      </section>

      <section className="section wrap caps">
        <div className="section-head">
          <p className="label">(03) — What I do</p>
          <RevealText as="h2" className="display section-title" text="Capabilities" />
        </div>
        <div className="caps-grid">
          {CAPABILITIES.map((c, i) => (
            <Reveal key={c.title} className="cap" delay={i * 0.1}>
              <p className="label">0{i + 1}</p>
              <h3 className="cap-title serif">{c.title}</h3>
              <p className="cap-text">{c.text}</p>
              <ul className="cap-list mono">
                {c.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
