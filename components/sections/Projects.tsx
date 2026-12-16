"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import { projects, projectsIntro } from "@/data/projects";
import { pad2 } from "@/lib/dom";
import { openProject } from "@/lib/projectModal";
import { useProjectPeek } from "@/hooks/useProjectPeek";
import SectionAnchor from "@/components/SectionAnchor";
import ProjectScreen from "@/components/ProjectScreens";

export default function Projects() {
  const listRef = useRef<HTMLOListElement>(null);
  const { peek, row } = useProjectPeek(listRef);

  return (
    <section className="pv-sec" id="projects" aria-labelledby="projects-title">
      <header className="pv-head">
        <h2 className="pv-h2" id="projects-title">
          {projectsIntro.title}
          <SectionAnchor id="projects" label="Projects" />
        </h2>
        <p className="pv-intro">{projectsIntro.intro}</p>
      </header>
      <ol className="plist pv-plist" ref={listRef}>
        {projects.map((p, i) => (
          <li key={p.title} className={p.feature ? "plist__item plist__item--feature" : "plist__item"}>
            <span className="plist__num" aria-hidden="true">
              {pad2(i + 1)}
            </span>
            <div className="plist__body">
              <p className="pv-tags">
                {p.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </p>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <p className="plist__meta">{p.meta}</p>
              {p.links && (
                <p className="plinks">
                  {p.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label}
                      <span aria-hidden="true"> ↗</span>
                    </a>
                  ))}
                </p>
              )}
              <dl className="pfr">
                <div>
                  <dt>Problem</dt>
                  <dd>{p.problem}</dd>
                </div>
                <div>
                  <dt>Fix</dt>
                  <dd>{p.fix}</dd>
                </div>
                <div>
                  <dt>Result</dt>
                  <dd>{p.result}</dd>
                </div>
              </dl>
            </div>
            <button
              className="plist__open"
              type="button"
              data-project={i}
              aria-haspopup="dialog"
              onClick={(e) => openProject(i, e.currentTarget)}
            >
              View details<span className="visually-hidden">: {p.title}</span>
            </button>
            {p.feature && <ProjectScreen id={p.caseStudy.hero} />}
          </li>
        ))}
      </ol>
      {/* hover preview: the row's case-study screen, without the hero styling */}
      {peek && row !== null && createPortal(<ProjectScreen id={projects[row].caseStudy.hero} />, peek)}
    </section>
  );
}
