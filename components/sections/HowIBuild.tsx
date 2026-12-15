"use client";

import { Fragment, useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { buildIntro, flowNodes, snippets, steps, type StepId } from "@/data/build";
import { pad2 } from "@/lib/dom";
import { highlightLines } from "@/lib/highlight";
import { useFlowEdges } from "@/hooks/useFlowEdges";
import { useBuildPin } from "@/hooks/useBuildPin";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import SectionAnchor from "@/components/SectionAnchor";

const order = flowNodes.map((n) => n.step);

/* How I build: selectable node flow with drawn edges, a step panel with a code
   example, pinned scroll-through on wide screens and an accordion below 1024px. */
export default function HowIBuild() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const currentRef = useRef<StepId>("understand");

  const [current, setCurrent] = useState<StepId>("understand");
  const [collapsed, setCollapsed] = useState(false);
  // Below 1024px the step details open directly under the tapped step.
  const accordion = useMediaQuery("(max-width: 1023px)");
  // leaving the accordion layout reopens the panel, as before
  const [wasAccordion, setWasAccordion] = useState(accordion);
  if (wasAccordion !== accordion) {
    setWasAccordion(accordion);
    if (!accordion) setCollapsed(false);
  }

  const select = useCallback((id: StepId) => {
    currentRef.current = id;
    setCurrent(id);
  }, []);

  const draw = useFlowEdges({ nodes: flowNodes, flowRef, svgRef, currentRef });
  const { pinned, scrollToStep } = useBuildPin({ sectionRef, canvasRef, order, currentRef, select });

  // redraw after the selection or the layout changes
  useLayoutEffect(() => draw(), [draw, current, accordion, collapsed]);

  const open = accordion && !collapsed;
  const step = steps[current];
  const snippet = snippets[current];

  const panel = (
    <div className="pv-step" id="pv-step">
      <div aria-live="polite">
        <p className="pv-step__count" aria-hidden="true">
          <span id="pv-step-n">{pad2(order.indexOf(current) + 1)}</span> / {pad2(order.length)}
        </p>
        <p className="pv-step__title" id="pv-step-title">
          {step.title}
        </p>
        <p className="pv-step__text" id="pv-step-text">
          {step.text}
        </p>
      </div>
      <figure className="code code--lines pv-snippet">
        <figcaption>
          <span id="pv-snippet-file">{snippet.file}</span>
          <span className="code__note">Example</span>
        </figcaption>
        <pre>
          <code id="pv-snippet-code" dangerouslySetInnerHTML={{ __html: highlightLines(snippet.code) }} />
        </pre>
      </figure>
    </div>
  );

  const canvasClass = [
    "pv-canvas",
    pinned && "is-pinned",
    accordion && "is-accordion",
    accordion && collapsed && "is-collapsed",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className="pv-sec" id="build" aria-labelledby="build-title" ref={sectionRef}>
      <header className="pv-head">
        <h2 className="pv-h2" id="build-title">
          {buildIntro.title}
          <SectionAnchor id="build" label="How I build" />
        </h2>
        <p className="pv-intro">{buildIntro.intro}</p>
      </header>

      <div className={canvasClass} ref={canvasRef}>
        <div className="pv-flow" id="pv-flow" ref={flowRef}>
          <svg className="pv-flow__edges" aria-hidden="true" ref={svgRef}></svg>
          {flowNodes.map((n) => {
            const isCurrent = n.step === current;
            const cls = ["node pv-node", n.branch && "pv-node--branch", n.end && "node--end"]
              .filter(Boolean)
              .join(" ");
            return (
              <Fragment key={n.step}>
                <button
                  className={cls}
                  type="button"
                  data-step={n.step}
                  data-to={n.to.length ? n.to.join(" ") : undefined}
                  style={{ "--c": n.column } as CSSProperties}
                  aria-pressed={isCurrent}
                  aria-controls={accordion ? "pv-step" : undefined}
                  aria-expanded={accordion ? isCurrent && open : undefined}
                  onClick={(e) => {
                    const btn = e.currentTarget;
                    // Tapping the step that is already open closes it; any other step opens.
                    const wasOpen = accordion && isCurrent && open;
                    if (accordion) setCollapsed(wasOpen);
                    select(n.step);
                    scrollToStep(n.step);
                    requestAnimationFrame(() => {
                      if (accordion && !wasOpen) btn.scrollIntoView({ block: "nearest" });
                    });
                  }}
                >
                  <span className="node__icon">
                    <svg>
                      <use href={`#${n.icon}`} />
                    </svg>
                  </span>
                  <span className="node__text">
                    <span className="node__title">{n.title}</span>
                    <span className="node__sub">{n.sub}</span>
                  </span>
                </button>
                {accordion && isCurrent && panel}
              </Fragment>
            );
          })}
        </div>
        {!accordion && panel}
      </div>
    </section>
  );
}
