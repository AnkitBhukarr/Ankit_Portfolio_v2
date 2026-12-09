import React from "react";
import { useLocation } from "react-router-dom";
import { RevealText, Reveal } from "./Motion";
import { PAGES, pageIndex } from "../data/profile";

// Header used by every inner page: "(03) — Skills" label, a huge serif
// title that rises in word by word, and an optional lead paragraph.
export default function PageHeader({ title, lead, meta, children }) {
  const { pathname } = useLocation();
  const page = PAGES.find((p) => p.to === pathname);
  return (
    <header className="page-head wrap">
      <div className="row label">
        <span>
          ({pageIndex(pathname)}) — {page ? page.label : "Page"}
        </span>
        {meta && <span>{meta}</span>}
      </div>
      <RevealText as="h1" className="display" text={title} immediate delay={0.1} />
      {lead && (
        <Reveal delay={0.35}>
          <p className="lead">{lead}</p>
        </Reveal>
      )}
      {children}
    </header>
  );
}
