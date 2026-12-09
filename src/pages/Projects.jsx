import React, { useState } from "react";
import PageHeader from "../components/PageHeader";
import ProjectIndex from "../components/ProjectIndex";
import { PROJECTS, PROJECT_KINDS } from "../data/projects";

export default function Projects() {
  const [kind, setKind] = useState("All");
  const list = kind === "All" ? PROJECTS : PROJECTS.filter((p) => p.kind.includes(kind));

  return (
    <>
      <PageHeader
        title="Selected work"
        meta={`${PROJECTS.length} projects`}
        lead="Full-stack products, backend systems and a few experiments — built, deployed and tested end to end."
      >
        <div className="filters mono" role="tablist" aria-label="Filter projects">
          {PROJECT_KINDS.map((k) => {
            const n = k === "All" ? PROJECTS.length : PROJECTS.filter((p) => p.kind.includes(k)).length;
            return (
              <button
                key={k}
                role="tab"
                aria-selected={kind === k}
                className={`filter${kind === k ? " is-active" : ""}`}
                onClick={() => setKind(k)}
              >
                {k} <sup>{n}</sup>
              </button>
            );
          })}
        </div>
      </PageHeader>

      <section className="wrap page-body">
        <ProjectIndex key={kind} projects={list} detailed />
      </section>
    </>
  );
}
