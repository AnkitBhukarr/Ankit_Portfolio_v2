import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import PageHeader from "../components/PageHeader";

// Certificates. Uncomment an entry (or add one) to show it; `img` is the
// thumbnail and `link` opens the full certificate.
const CERTS = {
  tech: [
    // {
    //   title: "Flipkart Hackathon",
    //   org: "Flipkart",
    //   date: "2022",
    //   img: "/certs/flipkart.jpg",
    //   link: "/certs/flipkart.jpg",
    // },
    // {
    //   title: "Solution Challenge",
    //   org: "Google Developers",
    //   date: "2023",
    //   img: "/certs/hack2skill.jpg",
    //   link: "/certs/hack2skill.jpg",
    // },
    // {
    //   title: "ADira",
    //   org: "SCET AI Club",
    //   date: "2025",
    //   img: "/certs/adira.png",
    //   link: "/certs/adira.png",
    // },
  ],
  other: [
    // {
    //   title: "codathon",
    //   org: "SCET tech fest",
    //   date: "2025",
    //   img: "/certs/codathon.jpg",
    //   link: "/certs/codathon.jpg",
    // },
    // {
    //   title: "bugbuzz",
    //   org: "SCET tech fest",
    //   date: "2025",
    //   img: "/certs/bugbuzz.jpg",
    //   link: "/certs/bugbuzz.jpg",
    // },
    // {
    //   title: "Dataloom",
    //   org: "SCET",
    //   date: "2024",
    //   img: "/certs/dataloom.jpg",
    //   link: "/certs/dataloom.jpg",
    // },
  ],
};

const TABS = [
  { key: "tech", label: "Tech" },
  { key: "other", label: "Others" },
];
const EASE = [0.2, 0.7, 0.1, 1];

export default function Certificates() {
  const [tab, setTab] = useState("tech");
  const [open, setOpen] = useState(null);
  const list = CERTS[tab];

  return (
    <>
      <PageHeader title="Certificates" lead="Hackathons, challenges and courses — technical and otherwise.">
        <div className="filters mono" role="tablist" aria-label="Certificate type">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              className={`filter${tab === t.key ? " is-active" : ""}`}
              onClick={() => setTab(t.key)}
            >
              {t.label} <sup>{CERTS[t.key].length}</sup>
            </button>
          ))}
        </div>
      </PageHeader>

      <section className="wrap page-body">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {list.length === 0 ? (
              <div className="empty">
                <p className="empty-title display">Nothing here <em>yet.</em></p>
                <p className="label">New certificates will appear here.</p>
              </div>
            ) : (
              <div className="certs">
                {list.map((c, i) => (
                  <button key={c.title} className="cert" onClick={() => setOpen(c)} data-cursor="View">
                    <span className="cert-img"><img src={c.img} alt="" loading="lazy" /></span>
                    <span className="cert-meta">
                      <span className="mono muted">{String(i + 1).padStart(2, "0")}</span>
                      <span className="cert-title serif">{c.title}</span>
                      <span className="mono muted">{c.org} · {c.date}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      <AnimatePresence>
        {open && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={open.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.img
              src={open.link || open.img}
              alt={open.title}
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
            />
            <p className="lightbox-meta mono">{open.title} — {open.org} · {open.date}</p>
            <button className="lightbox-close" onClick={() => setOpen(null)} aria-label="Close">
              <X size={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
