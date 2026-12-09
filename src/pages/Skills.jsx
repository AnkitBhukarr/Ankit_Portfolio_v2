import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import PageHeader from "../components/PageHeader";
import { Marquee, Reveal } from "../components/Motion";
import { SKILLS } from "../data/resume";

const ICON = (name, file = `${name}-original`) => `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${name}/${file}.svg`;

// Floating orbs. `dark` logos are inverted so they read on the black stage.
const ORBS = [
  { name: "C++", logo: ICON("cplusplus") },
  { name: "Python", logo: ICON("python") },
  { name: "TypeScript", logo: ICON("typescript") },
  { name: "JavaScript", logo: ICON("javascript") },
  { name: "Node.js", logo: ICON("nodejs") },
  { name: "Express", logo: ICON("express"), dark: true },
  { name: "React", logo: ICON("react") },
  { name: "Next.js", logo: ICON("nextjs"), dark: true },
  { name: "MongoDB", logo: ICON("mongodb") },
  { name: "PostgreSQL", logo: ICON("postgresql") },
  { name: "Redux", logo: ICON("redux") },
  { name: "Tailwind", logo: ICON("tailwindcss") },
  { name: "Docker", logo: ICON("docker") },
  { name: "Git", logo: ICON("git") },
  { name: "C", logo: ICON("c") },
];

const EXTRA = {
  "Data & ML": ["NumPy", "Pandas", "scikit-learn", "Matplotlib"],
  "Soft skills": ["Teamwork", "Problem solving", "Creativity", "Adaptability", "Communication"],
};

export default function Skills() {
  const stageRef = useRef(null);

  // Scatter the orbs without overlaps, then let each drift on its own loop.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const orbs = Array.from(stage.querySelectorAll(".orb"));
    const anims = [];
    const place = () => {
      const rect = stage.getBoundingClientRect();
      const placed = [];
      orbs.forEach((orb) => {
        const size = orb.offsetWidth;
        let x = 0, y = 0, tries = 0;
        do {
          x = Math.random() * Math.max(1, rect.width - size);
          y = Math.random() * Math.max(1, rect.height - size);
          tries++;
        } while (placed.some((p) => Math.hypot(p.x - x, p.y - y) < size + 16) && tries < 200);
        placed.push({ x, y });
        orb.style.left = `${x}px`;
        orb.style.top = `${y}px`;
      });
    };
    place();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      orbs.forEach((orb) => {
        const dx = (Math.random() - 0.5) * 70;
        const dy = (Math.random() - 0.5) * 70;
        anims.push(
          orb.animate([{ translate: "0 0" }, { translate: `${dx}px ${dy}px` }], {
            duration: 5000 + Math.random() * 3000,
            direction: "alternate",
            iterations: Infinity,
            easing: "ease-in-out",
          })
        );
      });
    }
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("resize", place);
      anims.forEach((a) => a.cancel());
    };
  }, []);

  const groups = { ...SKILLS, ...EXTRA };
  const all = Object.values(SKILLS).flat();

  return (
    <>
      <PageHeader
        title="Skills"
        meta={`${all.length} tools & topics`}
        lead="The stack I reach for, the fundamentals underneath it, and how I make sure it works."
      />

      <section className="wrap page-body">
        <motion.div
          ref={stageRef}
          className="orb-stage"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <span className="orb-stage-label label">Core stack</span>
          {ORBS.map((s, i) => (
            <motion.div
              key={s.name}
              className="orb"
              initial={{ opacity: 0, scale: 0.4 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.6, ease: [0.2, 0.7, 0.1, 1] }}
            >
              <img src={s.logo} alt="" className={s.dark ? "is-dark" : ""} loading="lazy" />
              <span className="mono">{s.name}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <Marquee items={all.slice(0, 14)} speed={46} reverse className="skills-marquee" />

      <section className="wrap section">
        <div className="skill-table">
          {Object.entries(groups).map(([group, items], i) => (
            <Reveal key={group} className="skill-row" delay={Math.min(i, 4) * 0.05}>
              <span className="mono muted">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="serif">{group}</h3>
              <ul>
                {items.map((it) => (
                  <li key={it} className="tag">{it}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
