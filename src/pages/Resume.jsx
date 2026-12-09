import React from "react";
import PageHeader from "../components/PageHeader";
import { Reveal } from "../components/Motion";
import { PROFILE } from "../data/profile";
import {
  HEADLINE, SUMMARY, EDUCATION, EXPERIENCE, RESUME_PROJECTS, SKILLS, ACHIEVEMENTS,
} from "../data/resume";

const PROFILES = [
  { name: "Codeforces", link: "https://codeforces.com/profile/ankitbhukar1234" },
  { name: "LeetCode", link: "https://leetcode.com/u/ankitbhukar/" },
  { name: "GeeksforGeeks", link: "https://www.geeksforgeeks.org/profile/ankitbhukar" },
  { name: "GitHub", link: "https://github.com/AnkitBhukarr" },
  { name: "LinkedIn", link: "https://www.linkedin.com/in/ankit-bhukar-4525ab324/" },
];

// A resume section: mono label on the left, content on the right.
function Block({ label, children }) {
  return (
    <Reveal className="cv-block">
      <p className="label cv-label">{label}</p>
      <div className="cv-body">{children}</div>
    </Reveal>
  );
}

function Entry({ item }) {
  return (
    <div className="cv-entry">
      <div className="cv-entry-head">
        <h3 className="serif">{item.title}</h3>
        <span className="mono muted">{item.place ? `${item.place} · ${item.when}` : item.when}</span>
      </div>
      <div className="cv-entry-sub">
        <em>{item.detail}</em>
        {(item.live || item.code) && (
          <span className="cv-links mono">
            {item.live && <a href={item.live} target="_blank" rel="noreferrer" className="link-line">Live ↗</a>}
            {item.code && <a href={item.code} target="_blank" rel="noreferrer" className="link-line">GitHub ↗</a>}
          </span>
        )}
      </div>
      {item.points && (
        <ul className="cv-points">
          {item.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Resume() {
  return (
    <>
      <PageHeader title="Resume" meta="Updated Dec 2026" lead={HEADLINE}>
        <div className="cv-actions">
          <a href="/resume.pdf" download className="btn solid">Download PDF <span className="arrow">↓</span></a>
          <a href="/resume.pdf" target="_blank" rel="noreferrer" className="btn">Open in new tab <span className="arrow">↗</span></a>
        </div>
      </PageHeader>

      <section className="wrap page-body cv">
        <Block label="Profile">
          <h2 className="cv-name display">{PROFILE.name}</h2>
          <p className="cv-contact mono">
            <span>3rd Year B.Tech — ECE · NIT Hamirpur</span>
            <span>{PROFILE.home}</span>
            <a href={`mailto:${PROFILE.email}`} className="link-line">{PROFILE.email}</a>
            <a href={`tel:${PROFILE.phone.replace(/\s/g, "")}`} className="link-line">{PROFILE.phone}</a>
          </p>
          <p className="lead">{SUMMARY}</p>
        </Block>

        <Block label="Education">
          {EDUCATION.map((e) => <Entry key={e.title} item={e} />)}
        </Block>

        <Block label="Experience">
          {EXPERIENCE.map((e) => <Entry key={e.title} item={e} />)}
        </Block>

        <Block label="Projects">
          {RESUME_PROJECTS.map((p) => <Entry key={p.title} item={p} />)}
        </Block>

        <Block label="Technical skills">
          <div className="cv-skills">
            {Object.entries(SKILLS).map(([group, skills]) => (
              <div key={group} className="cv-skill-row">
                <span className="mono muted">{group}</span>
                <span className="cv-skill-tags">
                  {skills.map((s) => <span key={s} className="tag">{s}</span>)}
                </span>
              </div>
            ))}
          </div>
        </Block>

        <Block label="Achievements">
          <ul className="cv-points cv-achievements">
            {ACHIEVEMENTS.map((a) => (
              <li key={a.label}>
                <strong>{a.label}.</strong> {a.text}
                {a.link && (
                  <a href={a.link.href} target="_blank" rel="noreferrer" className="link-line accent">{a.link.label}</a>
                )}
                {a.after}
              </li>
            ))}
          </ul>
        </Block>

        <Block label="Profiles">
          <p className="cv-profiles mono">
            {PROFILES.map((p) => (
              <a key={p.name} href={p.link} target="_blank" rel="noreferrer" className="link-line">{p.name} ↗</a>
            ))}
          </p>
        </Block>

        <Reveal className="cv-pdf">
          <div className="cv-pdf-bar mono">
            <span>resume.pdf</span>
            <a href="/resume.pdf" download className="link-line">Download ↓</a>
          </div>
          <iframe src="/resume.pdf" title={`${PROFILE.name} resume (PDF)`} />
        </Reveal>
      </section>
    </>
  );
}
