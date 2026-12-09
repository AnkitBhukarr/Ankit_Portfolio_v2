import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { PAGES, PROFILE, SOCIALS } from "../data/profile";
import { useLocalTime } from "./Motion";

const PRIMARY = ["/projects", "/skills", "/resume", "/about"];
const EASE = [0.2, 0.7, 0.1, 1];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const time = useLocalTime();

  // Close the menu on navigation and with Escape.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
  }, [open]);

  // Slide the bar away while scrolling down, bring it back on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      setHidden(y > 160 && y > last + 2);
      if (y < last - 2) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className={`nav${hidden && !open ? " is-hidden" : ""}${scrolled ? " is-scrolled" : ""}`}>
        <div className="nav-inner">
          <Link to="/" className="nav-brand mono" aria-label="Ankit Bhukar — home">
            <span className="nav-mark serif">AB</span>
            <span className="nav-name">{PROFILE.name}</span>
          </Link>

          <nav className="nav-links mono" aria-label="Primary">
            {PRIMARY.map((to) => {
              const p = PAGES.find((x) => x.to === to);
              return (
                <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}>
                  {p.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="nav-right">
            <Link to="/contact" className="btn nav-cta">
              Let’s talk <span className="arrow">↗</span>
            </Link>
            <button
              className="nav-menu mono"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
            >
              <span className="nav-menu-lines" data-open={open}>
                <i />
                <i />
              </span>
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            className="menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}
          >
            <nav className="menu-list wrap" aria-label="All pages">
              {PAGES.map((p, i) => (
                <motion.div
                  key={p.to}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.25 + i * 0.04, duration: 0.7, ease: EASE }}
                >
                  <NavLink to={p.to} end className={({ isActive }) => `menu-item${isActive ? " is-active" : ""}`}>
                    <span className="menu-num mono">{String(i + 1).padStart(2, "0")}</span>
                    <span className="menu-label display">{p.label}</span>
                    <span className="menu-arrow">→</span>
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            <motion.div
              className="menu-foot wrap mono"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <a href={`mailto:${PROFILE.email}`} className="link-line">{PROFILE.email}</a>
              <span className="menu-socials">
                {SOCIALS.slice(0, 4).map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="link-line">
                    {s.label}
                  </a>
                ))}
              </span>
              <span className="muted">{PROFILE.campus.name} · {time}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
