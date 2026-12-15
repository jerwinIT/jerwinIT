import { archCaption } from "@/data/projects";

/* CAIST portal architecture. Used on the featured project row and in its case study. */
export default function ArchDiagram({ titleId }: { titleId: string }) {
  return (
    <figure className="arch">
      <svg viewBox="0 0 520 300" role="img" aria-labelledby={titleId}>
        <title id={titleId}>
          Architecture: users reach a Next.js and shadcn/ui frontend with four modules, which calls
          FastAPI services. Playwright end-to-end tests run against the frontend, Pytest against the
          API, and OWASP ZAP scans the whole app.
        </title>
        <g className="arch__edges">
          <path d="M108 132 H146" markerEnd="url(#arch-arrow)" />
          <path d="M316 132 H354" markerStart="url(#arch-arrow)" markerEnd="url(#arch-arrow)" />
          <path className="arch__test" d="M211 236 V180" markerEnd="url(#arch-arrow)" />
          <path className="arch__test" d="M441 236 V156" markerEnd="url(#arch-arrow)" />
          <path className="arch__test" d="M335 236 V136" markerEnd="url(#arch-arrow)" />
        </g>
        <g className="arch__node">
          <rect x="16" y="112" width="92" height="40" rx="8" />
          <text x="62" y="137">Users</text>
        </g>
        <g className="arch__node arch__node--key">
          <rect x="148" y="88" width="168" height="88" rx="10" />
          <text x="164" y="114" className="arch__l">
            Next.js + shadcn/ui
          </text>
          <text x="164" y="132" className="arch__s">
            Frontend I led
          </text>
          {[164, 200, 236, 272].map((x) => (
            <rect key={x} className="arch__mod" x={x} y="146" width="30" height="16" rx="3" />
          ))}
        </g>
        <g className="arch__node">
          <rect x="356" y="112" width="148" height="40" rx="8" />
          <text x="430" y="137">FastAPI services</text>
        </g>
        <rect className="arch__lane" x="140" y="200" width="372" height="86" rx="12" />
        <text className="arch__lane-label" x="156" y="222">
          tests and scans
        </text>
        <g className="arch__node arch__node--test">
          <rect x="156" y="236" width="110" height="36" rx="8" />
          <text x="211" y="259">Playwright 40+</text>
        </g>
        <g className="arch__node arch__node--test">
          <rect x="282" y="236" width="106" height="36" rx="8" />
          <text x="335" y="259">OWASP ZAP</text>
        </g>
        <g className="arch__node arch__node--test">
          <rect x="398" y="236" width="98" height="36" rx="8" />
          <text x="447" y="259">Pytest API</text>
        </g>
      </svg>
      <figcaption>{archCaption}</figcaption>
    </figure>
  );
}
