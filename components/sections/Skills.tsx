"use client";

import { Fragment, useRef, useState } from "react";
import { education, skillProof, skillProofIdle, skills } from "@/data/skills";
import SectionAnchor from "@/components/SectionAnchor";

/* Skills and education. Hover, focus or tap a tool to see where it was used. */
export default function Skills() {
  const figureRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);

  const token = (name: string) => {
    if (!skillProof[name]) return <span className="s">&quot;{name}&quot;</span>;
    return (
      <span
        className={active === name ? "s has-proof is-on" : "s has-proof"}
        tabIndex={0}
        role="button"
        aria-describedby="skill-proof"
        onMouseEnter={() => setActive(name)}
        onFocus={() => setActive(name)}
        onClick={() => setActive(name)}
      >
        &quot;{name}&quot;
      </span>
    );
  };

  return (
    <section className="pv-sec" id="skills" aria-labelledby="skills-title">
      <header className="pv-head">
        <h2 className="pv-h2" id="skills-title">
          Skills and education
          <SectionAnchor id="skills" label="Skills and education" />
        </h2>
      </header>
      <div className="pv-two">
        <figure
          className="code code--lines"
          ref={figureRef}
          onMouseLeave={() => {
            if (!figureRef.current?.contains(document.activeElement)) setActive(null);
          }}
          onBlur={(e) => {
            if (!figureRef.current?.contains(e.relatedTarget as Node)) setActive(null);
          }}
        >
          <figcaption>skills.json</figcaption>
          <pre>
            <code>
              <span className="ln">
                <span className="p">{"{"}</span>
              </span>
              {skills.map((group, gi) => (
                <span className="ln" key={group.key}>
                  {"  "}
                  <span className="k">&quot;{group.key}&quot;</span>: [
                  {group.items.map((item, ii) => (
                    <Fragment key={item}>
                      {ii > 0 && ", "}
                      {token(item)}
                    </Fragment>
                  ))}
                  ]{gi < skills.length - 1 ? "," : ""}
                </span>
              ))}
              <span className="ln">
                <span className="p">{"}"}</span>
              </span>
            </code>
          </pre>
          <p className="skill-proof" id="skill-proof" aria-live="polite">
            {active ? (
              <>
                <b>{skillProof[active][0]}</b>
                {skillProof[active][1]}
              </>
            ) : (
              skillProofIdle
            )}
          </p>
        </figure>
        <dl className="kv">
          {education.map((e) => (
            <div key={e.term}>
              <dt>{e.term}</dt>
              <dd>{e.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
