import React from "react";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { Reveal, ScrollWords } from "../components/Motion";
import { PROFILE } from "../data/profile";
import { EDUCATION, EXPERIENCE, ACHIEVEMENTS, SUMMARY } from "../data/resume";

const NOW = [
  { k: "Studying", v: "B.Tech ECE, 3rd year — NIT Hamirpur" },
  { k: "Building", v: "InterviewIQ, an AI mock-interview platform" },
  { k: "Volunteering", v: "NSS NIT Hamirpur — building the unit’s website" },
  { k: "Looking for", v: "A software engineering internship" },
];

export default function About() {
  return (
    <>
      <PageHeader title="About" meta={`${PROFILE.home} → ${PROFILE.campus.name}`} />

      <section className="wrap about-top">
        <Reveal className="about-photo">
          <img src="/photo.jpg" alt={`Portrait of ${PROFILE.name}`} />
          <p className="label">{PROFILE.name} — {PROFILE.campus.name}</p>
        </Reveal>
        <div className="about-copy">
          <ScrollWords
            className="statement serif"
            text="I like systems that don’t fall over. Most of what I build is about the boring, important parts: data that stays consistent under concurrency, APIs that reject bad input, and tests that catch it before users do."
          />
          <Reveal>
            <p className="lead">{SUMMARY}</p>
          </Reveal>
          <Reveal>
            <p className="lead">
              Beyond code, I enjoy exploring design, experimenting with motion and interaction, and finding ways to
              blend artistic creativity with technical precision. The goal is software that not only performs, but
              also feels considered.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="wrap section-sm">
        <p className="label block-label">(Now)</p>
        <dl className="now">
          {NOW.map((n, i) => (
            <Reveal key={n.k} className="now-row" delay={i * 0.06}>
              <dt className="label">{n.k}</dt>
              <dd className="serif">{n.v}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      <section className="wrap section-sm">
        <p className="label block-label">(Experience)</p>
        {EXPERIENCE.map((e) => (
          <Reveal key={e.title} className="tl-row">
            <span className="mono tl-when">{e.when}</span>
            <div>
              <h3 className="tl-title serif">{e.title}</h3>
              <p className="tl-detail">{e.detail} · {e.place}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="wrap section-sm">
        <p className="label block-label">(Education)</p>
        {EDUCATION.map((e) => (
          <Reveal key={e.title} className="tl-row">
            <span className="mono tl-when">{e.when}</span>
            <div>
              <h3 className="tl-title serif">{e.title}</h3>
              <p className="tl-detail">{e.detail} · {e.place}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="wrap section-sm">
        <p className="label block-label">(Highlights)</p>
        {ACHIEVEMENTS.map((a) => (
          <Reveal key={a.label} className="tl-row">
            <span className="mono tl-when">{a.label}</span>
            <p className="tl-detail tl-big">
              {a.text}
              {a.link && (
                <a href={a.link.href} target="_blank" rel="noreferrer" className="link-line accent">
                  {a.link.label}
                </a>
              )}
              {a.after}
            </p>
          </Reveal>
        ))}
        <Reveal className="about-actions">
          <Link to="/resume" className="btn solid">Full resume <span className="arrow">↗</span></Link>
          <Link to="/contact" className="btn">Get in touch <span className="arrow">↗</span></Link>
        </Reveal>
      </section>
    </>
  );
}
