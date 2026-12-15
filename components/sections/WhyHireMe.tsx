"use client";

import { useRef } from "react";
import { whyIntro, whyItems } from "@/data/why";
import { pad2 } from "@/lib/dom";
import { usePinnedReveal } from "@/hooks/usePinnedReveal";
import SectionAnchor from "@/components/SectionAnchor";

/* Why hire me: pins and reveals its four items in turn. */
export default function WhyHireMe() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  usePinnedReveal({ sectionRef, stageRef, listRef });

  return (
    <section className="pv-sec pv-why" id="why" aria-labelledby="why-title" ref={sectionRef}>
      <div className="why-stage" ref={stageRef}>
        <header className="pv-head">
          <p className="pv-kicker">{whyIntro.kicker}</p>
          <h2 className="pv-h2" id="why-title">
            {whyIntro.title}
            <SectionAnchor id="why" label="Why hire me" />
          </h2>
          <p className="pv-intro">{whyIntro.intro}</p>
        </header>
        <ol className="why" ref={listRef}>
          {whyItems.map((item, i) => (
            <li key={item.title}>
              <p className="why__label">
                <span className="why__num">{pad2(i + 1)}</span> / {item.area}
              </p>
              <h3>{item.title}</h3>
              <p className="why__text">{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
