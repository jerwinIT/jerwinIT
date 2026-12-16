/* Projects: the list rows on the page and the case studies in the modal.
   Screens are real screenshots, listed in `screens` below and referenced by key. */

const shotBase = "https://raw.githubusercontent.com/jerwinIT/assetflow/main/docs/screenshots/";

/** Screenshots shown in the project rows and case studies. */
export const screens = {
  "assetflow-dashboard": {
    label: "Dashboard",
    src: shotBase + "01-dashboard.png",
    alt: "AssetFlow dashboard: flagged assets, unassigned count, recent activity, and counts by status and category.",
  },
  "assetflow-list": {
    label: "Assets",
    src: shotBase + "02-asset-list.png",
    alt: "Asset list filtered to websites, with search, status, category and assignee filters.",
  },
  "assetflow-detail": {
    label: "Asset detail",
    src: shotBase + "03-asset-detail.png",
    alt: "Asset detail page with its full activity history.",
  },
  "assetflow-import": {
    label: "CSV import",
    src: shotBase + "05-import-preview.png",
    alt: "CSV import preview with per-row validation before confirming.",
  },
  "assetflow-assistant": {
    label: "AI assistant",
    src: shotBase + "06-assistant-proposal.png",
    alt: "The AI assistant proposing one change for the user to confirm or cancel.",
  },
} as const;

export type ScreenKey = keyof typeof screens;

export type Term = { term: string; text: string };
export type Link = { label: string; href: string };

export type CaseSection =
  | { kind: "architecture"; heading: string }
  | { kind: "stack"; heading: string; items: Term[] }
  | { kind: "screens"; heading: string; shots: ScreenKey[]; note?: string }
  | { kind: "workflow"; heading: string; steps: Term[] };

export type Project = {
  title: string;
  /** shown on the modal's previous/next buttons */
  short: string;
  tags: string[];
  summary: string;
  meta: string;
  problem: string;
  fix: string;
  result: string;
  links?: Link[];
  /** the featured row shows its main screen inline */
  feature?: boolean;
  caseStudy: {
    pitch: string;
    /** main screen at the top of the case study; also the hover preview */
    hero: ScreenKey;
    overview: string;
    problem: string;
    solution: string;
    sections: CaseSection[];
  };
};

export const projectsIntro = {
  title: "Projects",
  intro: "Full-stack applications I've designed, built and shipped end to end.",
};

export const archCaption =
  "Every request takes the same path: session and workspace first, then validation, permissions, services, and org-scoped data access.";

export const projects: Project[] = [
  {
    title: "AssetFlow",
    short: "AssetFlow",
    tags: ["Web app", "AI", "Full stack"],
    summary:
      "One place for an agency's domains, websites, hosting and social accounts: who owns each one, what state it's in, and what needs attention.",
    meta: "Next.js 16, Prisma, PostgreSQL, Better Auth, Claude API",
    problem: "Agency assets live in spreadsheets with no owner, status or history",
    fix: "Workspace-scoped tracker with roles, CSV import and an AI assistant that proposes changes",
    result: "Shipped on Vercel with CI running lint, types, unit and end-to-end tests",
    links: [
      { label: "Live demo", href: "https://assetflow-alpha-inky.vercel.app" },
      { label: "Source", href: "https://github.com/jerwinIT/assetflow" },
    ],
    feature: true,
    caseStudy: {
      pitch:
        "An asset tracker for a digital marketing agency: domains, websites, hosting and social accounts, each with an owner, a status and a full history. Designed, built and deployed solo.",
      hero: "assetflow-dashboard",
      overview:
        "A multi-tenant Next.js app. Each user gets a workspace with Admin and Member roles, a dashboard built around what needs attention, CSV import, and a plain-English assistant. Built on a hypothetical agency scenario with synthetic data.",
      problem:
        "Agencies track client assets across spreadsheets and inboxes. Nobody knows who owns a domain, which sites are flagged, or what changed and when.",
      solution:
        "One workspace per organization, scoped on the server. Search, filter and archive assets, import a CSV all-or-nothing, and ask the assistant for a change it proposes and you confirm.",
      sections: [
        {
          kind: "screens",
          heading: "Screens",
          shots: ["assetflow-list", "assetflow-detail", "assetflow-import", "assetflow-assistant"],
        },
        { kind: "architecture", heading: "Architecture" },
        {
          kind: "stack",
          heading: "Engineering decisions",
          items: [
            { term: "Org scoping", text: "The workspace comes from the server session, never the browser; repositories add it to every query" },
            { term: "Safe AI", text: "The model sees only the request text and proposes one change; the server resolves, re-checks permissions and waits for confirmation" },
            { term: "All-or-nothing import", text: "CSV rows are validated and previewed; confirm imports every valid row or none" },
            { term: "Isolated tests", text: "Separate dev and test databases; test tooling refuses to run against dev" },
            { term: "Safe deploys", text: "Migrations run in the build, so the schema is ready before new code goes live" },
            { term: "Defense in depth", text: "Row-level security on every table as a backstop behind Prisma" },
          ],
        },
        {
          kind: "workflow",
          heading: "Request flow",
          steps: [
            { term: "Session", text: "Session to workspace membership" },
            { term: "Validate", text: "zod parses every input" },
            { term: "Authorize", text: "can(ctx, action) on the server" },
            { term: "Service", text: "Business rules, transactions, activity log" },
            { term: "Store", text: "Org-scoped repository, Prisma, Postgres" },
          ],
        },
        {
          kind: "stack",
          heading: "Tech stack",
          items: [
            { term: "Next.js 16 and React 19", text: "App Router, Server Components, Server Actions" },
            { term: "TypeScript, Tailwind 4, shadcn/ui", text: "Typed, accessible interface" },
            { term: "Prisma 7 and PostgreSQL", text: "Hosted on Supabase, server-only access" },
            { term: "Better Auth", text: "Email and password sessions" },
            { term: "Claude Haiku", text: "Plain-English assistant with daily caps" },
            { term: "Vitest and Playwright", text: "Unit, database and end-to-end tests" },
            { term: "GitHub Actions and Vercel", text: "CI on every PR, production deploys from main" },
          ],
        },
      ],
    },
  },
];
