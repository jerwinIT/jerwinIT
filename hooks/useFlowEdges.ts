"use client";

import { useCallback, useEffect, type RefObject } from "react";
import type { FlowNode, StepId } from "@/data/build";

const NS = "http://www.w3.org/2000/svg";
const R = 10;

const vertical = (x1: number, y1: number, x2: number, y2: number) => {
  if (Math.abs(x1 - x2) < 1) return `M${x1} ${y1} V${y2}`;
  const ym = (y1 + y2) / 2,
    d = x2 > x1 ? 1 : -1,
    r = Math.min(R, Math.abs(x2 - x1) / 2, (y2 - y1) / 2);
  return `M${x1} ${y1} V${ym - r} Q${x1} ${ym} ${x1 + d * r} ${ym} H${x2 - d * r} Q${x2} ${ym} ${x2} ${ym + r} V${y2}`;
};
const horizontal = (x1: number, y1: number, x2: number, y2: number) => {
  if (Math.abs(y1 - y2) < 1) return `M${x1} ${y1} H${x2}`;
  const xm = (x1 + x2) / 2,
    d = y2 > y1 ? 1 : -1,
    r = Math.min(R, Math.abs(y2 - y1) / 2, (x2 - x1) / 2);
  return `M${x1} ${y1} H${xm - r} Q${xm} ${y1} ${xm} ${y1 + d * r} V${y2 - d * r} Q${xm} ${y2} ${xm + r} ${y2} H${x2}`;
};

/**
 * Draws the "How I build" edges into the flow's <svg> from each node's `to`
 * list. Edges into the selected step (and everything before it) light up;
 * edges touching the AI branch are dashed. Redraws when the flow resizes.
 */
export function useFlowEdges({
  nodes,
  flowRef,
  svgRef,
  currentRef,
}: {
  nodes: FlowNode[];
  flowRef: RefObject<HTMLDivElement | null>;
  svgRef: RefObject<SVGSVGElement | null>;
  currentRef: RefObject<StepId>;
}) {
  const draw = useCallback(() => {
    const flow = flowRef.current;
    const svg = svgRef.current;
    if (!flow || !svg) return;
    const edges = nodes.flatMap((n) => n.to.map((to) => ({ from: n.step, to })));
    const ancestors = (id: StepId) => {
      const seen = new Set([id]);
      const queue = [id];
      while (queue.length) {
        const cur = queue.shift();
        edges
          .filter((e) => e.to === cur)
          .forEach((e) => {
            if (!seen.has(e.from)) {
              seen.add(e.from);
              queue.push(e.from);
            }
          });
      }
      return seen;
    };
    const byStep = (s: StepId) => flow.querySelector(`[data-step="${s}"]`)!;

    const box = flow.getBoundingClientRect();
    const single = getComputedStyle(flow).gridTemplateColumns.split(" ").length === 1;
    const lit = ancestors(currentRef.current);
    const frag = document.createDocumentFragment();
    const ports: [number, number, boolean][] = [];
    const rel = (r: DOMRect) => ({
      l: r.left - box.left,
      r: r.right - box.left,
      t: r.top - box.top,
      b: r.bottom - box.top,
      cx: r.left + r.width / 2 - box.left,
      cy: r.top + r.height / 2 - box.top,
    });
    edges.forEach(({ from, to }) => {
      const A = rel(byStep(from).getBoundingClientRect());
      const B = rel(byStep(to).getBoundingClientRect());
      let d: string, p1: [number, number], p2: [number, number];
      if (B.t >= A.b - 1) {
        // target below: leave from the bottom; in one column, run down the icon line
        const x1 = single ? A.l + 30 : A.cx,
          x2 = single ? B.l + 30 : B.cx;
        d = vertical(x1, A.b, x2, B.t);
        p1 = [x1, A.b];
        p2 = [x2, B.t];
      } else {
        d = horizontal(A.r, A.cy, B.l, B.cy);
        p1 = [A.r, A.cy];
        p2 = [B.l, B.cy];
      }
      const active = lit.has(from) && lit.has(to);
      const optional = from === "ai" || to === "ai";
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", d);
      path.setAttribute("class", `edge${active ? " is-active" : ""}${optional ? " edge--optional" : ""}`);
      frag.append(path);
      ports.push([...p1, active], [...p2, active]);
    });
    ports.forEach(([cx, cy, active]) => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", String(cx));
      c.setAttribute("cy", String(cy));
      c.setAttribute("r", "3.5");
      c.setAttribute("class", active ? "port is-active" : "port");
      frag.append(c);
    });
    svg.replaceChildren(frag);
  }, [nodes, flowRef, svgRef, currentRef]);

  useEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;
    const ro = new ResizeObserver(draw);
    ro.observe(flow);
    let alive = true;
    document.fonts?.ready.then(() => alive && draw());
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [draw, flowRef]);

  return draw;
}
