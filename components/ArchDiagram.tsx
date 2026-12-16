import { archCaption } from "@/data/projects";

/* AssetFlow request path. Used in its case study. */
export default function ArchDiagram({ titleId }: { titleId: string }) {
  return (
    <figure className="arch">
      <svg viewBox="0 0 520 262" role="img" aria-labelledby={titleId}>
        <title id={titleId}>
          Architecture: the browser calls Next.js Server Components and Server Actions. Each request
          resolves the session to a workspace, is validated with zod and authorized with can(), then
          goes to services, which use org-scoped repositories to reach Supabase Postgres through
          Prisma. Services send only the request text to Claude Haiku. Vitest, Playwright and GitHub
          Actions cover it.
        </title>
        <g className="arch__edges">
          <path d="M100 40 H122" markerEnd="url(#arch-arrow)" />
          <path d="M256 40 H278" markerEnd="url(#arch-arrow)" />
          <path d="M384 40 H406" markerEnd="url(#arch-arrow)" />
          <path d="M456 60 V110" markerEnd="url(#arch-arrow)" />
          <path d="M388 132 H366" markerEnd="url(#arch-arrow)" />
          <path d="M236 132 H214" markerEnd="url(#arch-arrow)" />
          <path className="arch__test" d="M446 152 V174" markerEnd="url(#arch-arrow)" />
        </g>
        <g className="arch__node">
          <rect x="16" y="20" width="84" height="40" rx="8" />
          <text x="58" y="45">Browser</text>
        </g>
        <g className="arch__node arch__node--key">
          <rect x="124" y="20" width="132" height="40" rx="8" />
          <text x="190" y="45">Next.js 16</text>
        </g>
        <g className="arch__node">
          <rect x="280" y="20" width="104" height="40" rx="8" />
          <text x="332" y="45">Session → org</text>
        </g>
        <g className="arch__node">
          <rect x="408" y="20" width="96" height="40" rx="8" />
          <text x="456" y="45">zod · can()</text>
        </g>
        <g className="arch__node arch__node--key">
          <rect x="388" y="112" width="116" height="40" rx="8" />
          <text x="446" y="137">Services</text>
        </g>
        <g className="arch__node">
          <rect x="238" y="112" width="126" height="40" rx="8" />
          <text x="301" y="137">Org-scoped repos</text>
        </g>
        <g className="arch__node">
          <rect x="16" y="112" width="196" height="40" rx="8" />
          <text x="114" y="137">Prisma · Supabase Postgres</text>
        </g>
        <g className="arch__node">
          <rect x="388" y="176" width="116" height="36" rx="8" />
          <text x="446" y="198">Claude Haiku</text>
        </g>
        <text className="arch__note" x="446" y="230">
          request text only
        </text>
        <rect className="arch__lane" x="16" y="176" width="352" height="78" rx="12" />
        <text className="arch__lane-label" x="32" y="196">
          tests and CI
        </text>
        <g className="arch__node arch__node--test">
          <rect x="32" y="208" width="96" height="32" rx="8" />
          <text x="80" y="228">Vitest</text>
        </g>
        <g className="arch__node arch__node--test">
          <rect x="140" y="208" width="96" height="32" rx="8" />
          <text x="188" y="228">Playwright</text>
        </g>
        <g className="arch__node arch__node--test">
          <rect x="248" y="208" width="104" height="32" rx="8" />
          <text x="300" y="228">GitHub Actions</text>
        </g>
      </svg>
      <figcaption>{archCaption}</figcaption>
    </figure>
  );
}
