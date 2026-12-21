"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { projects, screens, type CaseSection, type Project } from "@/data/projects";
import { afterAnimation, pad2 } from "@/lib/dom";
import { setProjectOpener } from "@/lib/projectModal";
import ArchDiagram from "@/components/ArchDiagram";
import LeadFlowDiagram from "@/components/LeadFlowDiagram";
import ProjectScreen from "@/components/ProjectScreens";

const total = projects.length;
const wrap = (i: number) => (i + total) % total;

function Section({ section }: { section: CaseSection }) {
  switch (section.kind) {
    case "architecture":
      return (
        <section className="pm-sec">
          <h3>{section.heading}</h3>
          {section.diagram === "lead-flow" ? <LeadFlowDiagram /> : <ArchDiagram titleId="arch-t2" />}
        </section>
      );
    case "stack":
      return (
        <section className="pm-sec">
          <h3>{section.heading}</h3>
          <dl className="pm-stack">
            {section.items.map((it, i) => (
              <div key={i}>
                <dt>{it.term}</dt>
                <dd>{it.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
    case "screens":
      return (
        <section className="pm-sec">
          <h3>{section.heading}</h3>
          <div className="pm-shots">
            {section.shots.map((s) => (
              <ProjectScreen key={s} id={s} wide={section.wide?.includes(s)} />
            ))}
          </div>
          {section.note && <p className="pm-note">{section.note}</p>}
        </section>
      );
    case "workflow":
      return (
        <section className="pm-sec">
          <h3>{section.heading}</h3>
          <ol className="pm-flow">
            {section.steps.map((s) => (
              <li key={s.term}>
                <b>{s.term}</b>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </section>
      );
    case "tools":
      return (
        <section className="pm-sec">
          <h3>{section.heading}</h3>
          <ol className="pm-tools">
            {section.tools.map((t, n) => (
              <li key={t.name} className={t.tall ? "pm-tool pm-tool--tall" : "pm-tool"}>
                <div className="pm-tool__text">
                  <p className="pm-tool__meta">
                    <span>{pad2(n + 1)}</span>
                    {t.surface}
                  </p>
                  <h4>{t.name}</h4>
                  <p>{t.text}</p>
                  <ul>
                    {t.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <a className="pm-tool__full" href={screens[t.shot].src} target="_blank" rel="noopener noreferrer">
                    Full screenshot<span aria-hidden="true"> ↗</span>
                  </a>
                </div>
                <ProjectScreen id={t.shot} />
              </li>
            ))}
          </ol>
        </section>
      );
  }
}

function CaseStudy({ project }: { project: Project }) {
  const c = project.caseStudy;
  return (
    <>
      <div className="pm-intro">
        <h2 id="pm-title">{project.title}</h2>
        <p className="pm-intro__pitch">{c.pitch}</p>
        {project.links && (
          <p className="plinks pm-intro__links">
            {project.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label}
                <span aria-hidden="true"> ↗</span>
              </a>
            ))}
          </p>
        )}
      </div>
      <ProjectScreen id={c.hero} hero />
      <div className="pm-cols">
        <section>
          <h3>Overview</h3>
          <p>{c.overview}</p>
        </section>
        <section>
          <h3>Problem</h3>
          <p>{c.problem}</p>
        </section>
        <section>
          <h3>Solution</h3>
          <p>{c.solution}</p>
        </section>
      </div>
      {c.sections.map((s, i) => (
        <Section key={i} section={s} />
      ))}
    </>
  );
}

/* Project case studies in a <dialog>: previous/next (buttons or arrow keys)
   slide in the direction of travel; Escape or the backdrop closes it, and
   focus goes back to the "View details" button that opened it. */
export default function ProjectModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const busy = useRef(false);
  const indexRef = useRef(0);
  // the case study body stays empty until the first open, as before
  const [index, setIndex] = useState<number | null>(null);

  const render = useCallback((i: number) => {
    indexRef.current = i;
    flushSync(() => setIndex(i));
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, []);

  useEffect(() => {
    setProjectOpener((i, from) => {
      const modal = dialogRef.current;
      if (!modal || typeof modal.showModal !== "function") return;
      trigger.current = from;
      render(i);
      modal.showModal();
      document.documentElement.style.overflow = "hidden";
      closeRef.current?.focus();
    });
    return () => setProjectOpener(null);
  }, [render]);

  const go = async (step: number) => {
    const body = bodyRef.current;
    if (busy.current || !body || total < 2) return;
    busy.current = true;
    body.style.setProperty("--dir", String(step));
    body.classList.add("is-leaving");
    await afterAnimation(body, 220);
    body.classList.remove("is-leaving");
    render(wrap(indexRef.current + step));
    body.classList.add("is-entering");
    busy.current = false;
    await afterAnimation(body, 450);
    body.classList.remove("is-entering");
  };

  const close = async () => {
    const modal = dialogRef.current;
    const frame = frameRef.current;
    if (!modal || !frame || !modal.open || modal.classList.contains("is-closing")) return;
    modal.classList.add("is-closing");
    await afterAnimation(frame, 300);
    modal.classList.remove("is-closing");
    modal.close();
  };

  const i = index ?? 0;
  const prev = projects[wrap(i - 1)];
  const next = projects[wrap(i + 1)];

  return (
    <dialog
      className="pm"
      id="project-modal"
      aria-labelledby="pm-title"
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onKeyDown={(e) => {
        if ((e.target as Element).matches("input, textarea")) return;
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
      onClose={() => {
        document.documentElement.style.overflow = "";
        trigger.current?.focus();
      }}
    >
      <div className="pm__frame" ref={frameRef}>
        <header className="pm__head">
          <p className="pm__count">
            <span id="pm-index">{pad2(i + 1)}</span> of {pad2(total)}
          </p>
          <p className="pm__crumb" id="pm-crumb">
            {projects[i].title}
          </p>
          <button
            className="pm__close"
            type="button"
            id="pm-close"
            aria-label="Close project details"
            ref={closeRef}
            onClick={close}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>
        <div className="pm__scroll" id="pm-scroll" ref={scrollRef}>
          <div className="pm__body" id="pm-body" ref={bodyRef}>
            {index !== null && <CaseStudy project={projects[index]} />}
          </div>
        </div>
        <footer className="pm__foot" hidden={total < 2}>
          <button
            className="pm__nav"
            type="button"
            id="pm-prev"
            aria-label={`Previous project: ${prev.title}`}
            onClick={() => go(-1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" />
            </svg>
            <span>
              <small>Previous</small>
              <b id="pm-prev-name">{prev.short}</b>
            </span>
          </button>
          <div className="pm__dots" aria-hidden="true">
            {projects.map((p, n) => (
              <i key={p.title} className={index !== null && n === i ? "is-on" : undefined}></i>
            ))}
          </div>
          <button
            className="pm__nav pm__nav--next"
            type="button"
            id="pm-next"
            aria-label={`Next project: ${next.title}`}
            onClick={() => go(1)}
          >
            <span>
              <small>Next</small>
              <b id="pm-next-name">{next.short}</b>
            </span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </footer>
      </div>
    </dialog>
  );
}
