"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { roles, type Role } from "@/data/experience";
import { useTimelineProgress } from "@/hooks/useTimelineProgress";
import { useHydrated } from "@/hooks/useHydrated";
import SectionAnchor from "@/components/SectionAnchor";

// stagger order for the reveal (CSS var --i)
const order = (i: number) => ({ "--i": i }) as CSSProperties;

function TimelineRole({ role, n }: { role: Role; n: number }) {
  const ref = useRef<HTMLLIElement>(null);
  // Without JavaScript the details are shown and the toggle stays hidden.
  // Once mounted, details start open and the button collapses them.
  const live = useHydrated();
  const [open, setOpen] = useState(true);
  const moreId = `tl-more-${n}`;

  // is-open lives on the <li> beside classes the timeline hook sets, so it
  // is toggled directly instead of through className.
  useEffect(() => {
    ref.current?.classList.toggle("is-open", live && open);
  }, [live, open]);

  return (
    <li className="tl" ref={ref}>
      <div className="tl__meta">
        <p className="tl__company" data-r="" style={order(0)}>
          {role.company}
        </p>
        <p className="tl__date" data-r="" style={order(1)}>
          <time dateTime={role.from.datetime}>{role.from.label}</time> to{" "}
          {role.to === "present" ? "present" : <time dateTime={role.to.datetime}>{role.to.label}</time>}
        </p>
        <p className="tl__type" data-r="" style={order(2)}>
          {role.type}
        </p>
      </div>
      <div className="tl__body">
        <h3 className="tl__role" data-r="" style={order(3)}>
          {role.role}
        </h3>
        <p className="tl__stat" data-r="" style={order(4)}>
          <strong>
            <span data-count-to={role.stat.value}>{role.stat.value}</span>
            {role.stat.suffix}
          </strong>
          <span>{role.stat.label}</span>
        </p>
        <button
          className="tl__toggle"
          type="button"
          aria-expanded={live && open}
          aria-controls={moreId}
          hidden={!live}
          data-r=""
          style={order(5)}
          onClick={() => setOpen((o) => !o)}
        >
          {live && open ? "Hide details" : "Show details"}
        </button>
        <div className="tl__more" id={moreId}>
          <div className="tl__more-inner">
            <ul className="tl__points">
              {role.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {role.photo && (
              <figure className="tl__photo">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
                <img src={role.photo.src} alt={role.photo.alt} loading="lazy" decoding="async" />
                <figcaption>{role.photo.caption}</figcaption>
              </figure>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

export default function Experience() {
  const timelineRef = useRef<HTMLOListElement>(null);
  useTimelineProgress(timelineRef);

  return (
    <section className="pv-sec" id="experience" aria-labelledby="exp-title">
      <header className="pv-head">
        <h2 className="pv-h2" id="exp-title">
          Experience
          <SectionAnchor id="experience" label="Experience" />
        </h2>
      </header>
      <ol className="timeline" ref={timelineRef}>
        <li className="tl-progress" aria-hidden="true">
          <i></i>
        </li>
        {roles.map((role, i) => (
          <TimelineRole key={role.company} role={role} n={i + 1} />
        ))}
      </ol>
    </section>
  );
}
