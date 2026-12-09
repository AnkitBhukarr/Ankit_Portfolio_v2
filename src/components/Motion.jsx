import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform, animate } from "framer-motion";
import { PROFILE } from "../data/profile";

const EASE = [0.2, 0.7, 0.1, 1];

// Words rise out of a mask one after another when the text enters view.
export function RevealText({ text, as: Tag = "span", className = "", delay = 0, stagger = 0.045, immediate = false }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const show = immediate || inView;
  const words = String(text).split(" ");
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span className="rv-line" key={i} aria-hidden="true">
          <motion.span
            className="rv-word"
            initial={{ y: "110%" }}
            animate={show ? { y: "0%" } : { y: "110%" }}
            transition={{ duration: 0.9, ease: EASE, delay: delay + i * stagger }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}

// Fade + rise for any block when it scrolls into view.
export function Reveal({ children, delay = 0, y = 28, className = "", as = "div", ...rest }) {
  const M = motion[as] || motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </M>
  );
}

// A paragraph whose words light up as you scroll through it.
export function ScrollWords({ text, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  );
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} aria-hidden="true">
      {children}{" "}
    </motion.span>
  );
}

// Counts up to `value` once visible.
export function CountUp({ value, suffix = "", duration = 1.6 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    const c = animate(0, value, { duration, ease: EASE, onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, value, duration]);
  return (
    <span ref={ref}>
      {n.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

// Live local time in India, e.g. "23:41 IST".
export function useLocalTime() {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: PROFILE.timeZone }).format(new Date()) + " IST";
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 10000);
    return () => clearInterval(id);
  }, []);
  return t;
}

// Endless horizontal ticker.
export function Marquee({ items, speed = 38, className = "", reverse = false }) {
  const row = (
    <div className="marquee-row" aria-hidden="true">
      {items.map((it, i) => (
        <span className="marquee-item" key={i}>
          {it}
          <span className="marquee-sep">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`marquee ${className}`} aria-label={items.join(", ")}>
      <div className="marquee-track" style={{ animationDuration: `${speed}s`, animationDirection: reverse ? "reverse" : "normal" }}>
        {row}
        {row}
      </div>
    </div>
  );
}
