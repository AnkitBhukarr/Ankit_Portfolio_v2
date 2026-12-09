import React, { useEffect, useRef, useState } from "react";
import { PORTRAIT_MAP } from "./PointPortrait";

// Intro loader: a ring of dots fills while a dot-matrix counter ticks to
// 100, the digits redraw as a check, then the panel lifts off the page.
// Shown once per browser session; skipped for reduced motion.

const DIGITS = {
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
};
const CHECK = [
  "00000000000001100",
  "00000000000011000",
  "00000000000110000",
  "00011000001100000",
  "00001100011000000",
  "00000110110000000",
  "00000011100000000",
];
const COLS = 17;
const ROWS = 7;
const RING = 64;
const SESSION_KEY = "ab_intro_seen";

export function shouldShowIntro() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return !sessionStorage.getItem(SESSION_KEY);
  } catch {
    return true;
  }
}

function grid(value, checkCols) {
  // 17 x 7 grid: three 5-wide digits with 1-column gaps, or the check.
  const cells = [];
  if (checkCols != null) {
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) cells.push(CHECK[r][c] === "1" && c <= checkCols);
    return cells;
  }
  const str = String(value).padStart(3, "0");
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const d = Math.floor(c / 6);
      const x = c % 6;
      cells.push(x < 5 && DIGITS[str[d]][r][x] === "1");
    }
  }
  return cells;
}

export default function Loader({ onDone }) {
  const [p, setP] = useState(0); // 0..1 shown progress
  const [checkCols, setCheckCols] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const ready = useRef({ map: false, fonts: false });

  useEffect(() => {
    document.documentElement.classList.add("is-loading");
    const img = new Image();
    img.onload = img.onerror = () => (ready.current.map = true);
    img.src = PORTRAIT_MAP;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => (ready.current.fonts = true));
    // Never hold the page hostage: give up waiting after 6 s.
    const giveUp = setTimeout(() => (ready.current = { map: true, fonts: true }), 6000);

    const t0 = performance.now();
    let raf = 0;
    let shown = 0;
    const tick = () => {
      const el = (performance.now() - t0) / 1000;
      const real = (ready.current.map ? 0.6 : 0) + (ready.current.fonts ? 0.4 : 0);
      const cap = real >= 1 ? 1 : 0.86;
      const timeP = Math.min(1, el / 1.5);
      const want = Math.min(cap, 1 - Math.pow(1 - timeP, 2));
      shown += (want - shown) * 0.18;
      if (want === 1 && shown > 0.995) shown = 1;
      setP(shown);
      if (shown < 1) raf = requestAnimationFrame(tick);
      else finish();
    };
    raf = requestAnimationFrame(tick);

    let timers = [];
    function finish() {
      // Draw the check left to right, hold, then lift the panel.
      for (let c = 0; c <= COLS; c++) timers.push(setTimeout(() => setCheckCols(c), 140 + c * 22));
      timers.push(setTimeout(() => setLeaving(true), 140 + COLS * 22 + 380));
      timers.push(
        setTimeout(() => {
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            /* private mode */
          }
          document.documentElement.classList.remove("is-loading");
          onDone && onDone();
        }, 140 + COLS * 22 + 380 + 850)
      );
    }

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(giveUp);
      timers.forEach(clearTimeout);
      document.documentElement.classList.remove("is-loading");
    };
  }, []);

  const value = Math.round(p * 100);
  const cells = grid(value, checkCols);
  const lit = Math.round(p * RING);
  const R = 118;
  const S = 9; // dot pitch in the matrix
  const mx = -((COLS - 1) * S) / 2;
  const my = -((ROWS - 1) * S) / 2;

  return (
    <div className={`loader${leaving ? " is-leaving" : ""}`} role="status" aria-label={`Loading ${value}%`}>
      <div className="loader-top mono">
        <span>Ankit Bhukar</span>
        <span>Portfolio · {new Date().getFullYear()}</span>
      </div>

      <svg className="loader-dial" viewBox="-150 -150 300 300" aria-hidden="true">
        {Array.from({ length: RING }, (_, i) => {
          const a = (i / RING) * Math.PI * 2 - Math.PI / 2;
          const on = i < lit;
          return (
            <circle key={i} cx={Math.cos(a) * R} cy={Math.sin(a) * R} r={on ? 2.1 : 1.5}
              className={on ? "on" : "off"} />
          );
        })}
        {lit > 0 && lit < RING && (
          <circle
            cx={Math.cos((lit / RING) * Math.PI * 2 - Math.PI / 2) * R}
            cy={Math.sin((lit / RING) * Math.PI * 2 - Math.PI / 2) * R}
            r={4.5}
            className="head"
          />
        )}
        {cells.map((on, i) => (
          <circle key={`m${i}`} cx={mx + (i % COLS) * S} cy={my + Math.floor(i / COLS) * S}
            r={on ? 3 : 1.4} className={on ? "on" : "off"} />
        ))}
      </svg>

      <div className="loader-bottom mono">
        <span>{checkCols != null ? "Ready" : "Assembling point cloud"}</span>
        <span>{String(value).padStart(3, "0")} / 100</span>
      </div>
    </div>
  );
}
