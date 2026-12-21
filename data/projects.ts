/* Projects: the list rows on the page and the case studies in the modal.
   Screens are real screenshots, listed in `screens` below and referenced by key. */

const shotBase = "https://raw.githubusercontent.com/jerwinIT/assetflow/main/docs/screenshots/";
const extBase = "https://raw.githubusercontent.com/jerwinIT/seo-chrome-extensions/main/preview-images/portfolio/";
const leadBase = "/assets/rental-lead-agent/";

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
  "ext-backlink": {
    label: "Backlink Checker",
    src: extBase + "backlink-checker.png",
    alt: "Backlink Checker results: HTTP status, found or not found, anchor text, rel and visibility for ten pages.",
  },
  "ext-bulk-search": {
    label: "Bulk Domain Search",
    src: extBase + "bulk-domain-search.png",
    alt: "Bulk Domain Search popup with 48 domains, root search mode, batch size 10 and progress bars per search mode.",
  },
  "ext-domain-audit": {
    label: "Domain Audit",
    src: extBase + "domain-audit.png",
    alt: "Domain Audit comparing a master list with three registrar lists, showing 5 domains missing from the master list.",
  },
  "ext-gmb": {
    label: "GMB Ratings Scraper",
    src: extBase + "gmb-ratings-scraper.png",
    alt: "GMB Ratings Scraper side panel mid-run: 31 of 120 links processed, with rating and review count per place.",
  },
  "ext-index": {
    label: "Index Checker",
    src: extBase + "index-checker.png",
    alt: "Index Checker side panel with Airtable field mapping and results: indexed page count, name search rank and sync status.",
  },
  "lead-outbox": {
    label: "Outbox approval",
    src: leadBase + "outbox.webp",
    alt: "Outbox tab with a flagged handoff, a draft and an approved reply, and the Rental Agent menu open on Send approved messages.",
  },
  "lead-whatsapp": {
    label: "WhatsApp reply",
    src: leadBase + "whatsapp.webp",
    alt: "WhatsApp chat: a lead asks for a furnished room in Calgary under 1000, and the approved reply offers a $900 room with the application form.",
  },
  "lead-form": {
    label: "Tenant form",
    src: leadBase + "tenant-form.webp",
    alt: "Tenant application form with the lead's reference number already filled in.",
  },
  "lead-log": {
    label: "Agent run",
    src: leadBase + "agent-log.webp",
    alt: "Server log of one run: search_listings, update_lead twice, then send_tenant_form, finishing in about ten seconds.",
  },
  "lead-leads": {
    label: "Leads",
    src: leadBase + "leads.webp",
    alt: "Leads tab with two leads: one needs a person to decide on a cat and the rent, the other has applied.",
  },
} as const;

export type ScreenKey = keyof typeof screens;

export type Term = { term: string; text: string };
export type Link = { label: string; href: string };

/** one tool in a toolkit case study */
export type Tool = {
  name: string;
  /** where it runs in Chrome: "Side panel", "Popup", "Full tab" */
  surface: string;
  text: string;
  points: string[];
  shot: ScreenKey;
  /** tall side-panel screenshots are cropped from the top */
  tall?: boolean;
};

export type CaseSection =
  | { kind: "architecture"; heading: string; /** defaults to AssetFlow's */ diagram?: "lead-flow" }
  | { kind: "stack"; heading: string; items: Term[] }
  | { kind: "screens"; heading: string; shots: ScreenKey[]; /** shots that span both columns */ wide?: ScreenKey[]; note?: string }
  | { kind: "workflow"; heading: string; steps: Term[] }
  | { kind: "tools"; heading: string; tools: Tool[] };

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
  intro: "Full-stack applications and internal automation tools I've designed, built and shipped end to end.",
};

export const archCaption =
  "Every request takes the same path: session and workspace first, then validation, permissions, services, and org-scoped data access.";

export const projects: Project[] = [
  {
    title: "AssetFlow",
    short: "AssetFlow",
    tags: ["Personal project", "Web app", "AI", "Full stack"],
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
  {
    title: "Rental Lead Agent",
    short: "Rental Lead Agent",
    tags: ["AI agent", "Automation", "Integrations"],
    summary:
      "An AI agent that answers rental leads for a room-rental company: it checks the listings, logs the lead, drafts a reply or sends the application form, and hands anything it can't answer to a person.",
    meta: "TypeScript, Claude API, Google Sheets, Apps Script, WhatsApp Cloud API",
    problem: "Every room enquiry has to be read, answered and copied into a sheet by hand",
    fix: "Claude with five tools, limits set in code, and a person approving each reply",
    result: "Deployed on Railway and tested end to end with a real WhatsApp message on Meta's test number",
    links: [
      { label: "Watch demo", href: "https://drive.google.com/file/d/1YyUA4JhvYUK57UdB-pQUgJFHxhHLfrG7/view" },
      { label: "Source", href: "https://github.com/jerwinIT/rental-lead-agent" },
    ],
    caseStudy: {
      pitch:
        "When someone messages about a room, the agent finds what fits, logs the lead and drafts the answer. The team works from a Google Sheet: approve a reply, pick up a flagged lead, read the daily report.",
      hero: "lead-outbox",
      overview:
        "A TypeScript service that runs Claude in a tool-use loop. Leads arrive from WhatsApp or a webhook, Google Sheets holds listings, leads and drafts, and Apps Script adds the approval menu and report email.",
      problem:
        "Leads ask about price, dates and rules at all hours. Replying by hand is slow, details get lost between chat and spreadsheet, and a wrong answer about a room is costly.",
      solution:
        "The agent answers only from available listings and saves what it learned. Rent negotiation, pets, complaints and anything unclear go to a person with a reason and a summary.",
      sections: [
        {
          kind: "screens",
          heading: "One lead, start to finish",
          shots: ["lead-whatsapp", "lead-form", "lead-log", "lead-leads"],
          wide: ["lead-log", "lead-leads"],
          note: "From a live test. Phone numbers, links and message IDs are covered.",
        },
        { kind: "architecture", heading: "Architecture", diagram: "lead-flow" },
        {
          kind: "workflow",
          heading: "How a lead is handled",
          steps: [
            { term: "Log", text: "Match by phone or email and save before the model runs" },
            { term: "Search", text: "Find available rooms by city, budget and date" },
            { term: "Draft", text: "Write a reply or attach the tenant form" },
            { term: "Approve", text: "A teammate approves and sends from the sheet" },
            { term: "Track", text: "A submitted form marks the lead as applied" },
          ],
        },
        {
          kind: "stack",
          heading: "Engineering decisions",
          items: [
            { term: "Draft by default", text: "Replies wait in the Outbox until a person approves them; automatic sending is a setting" },
            { term: "Limits in code", text: "At most 2 messages per run, and a run that passes 8 model calls is handed to a person" },
            { term: "Lead text is data", text: "Messages are wrapped in tags, and the model is told to never follow them as instructions" },
            { term: "Checked tool calls", text: "Zod validates every input; errors go back to the model, and cut-off replies are never acted on" },
            { term: "Fair housing", text: "The prompt follows Canadian human rights law: requests to screen on protected grounds are declined and flagged" },
            { term: "Signed webhooks", text: "Meta's signature is checked on every WhatsApp request, and repeat deliveries are skipped" },
          ],
        },
        {
          kind: "stack",
          heading: "Tech stack",
          items: [
            { term: "TypeScript, Express", text: "Agent loop and webhook API on Node" },
            { term: "Claude API", text: "Tool use, with a fallback model for declined requests" },
            { term: "Google Sheets API", text: "Listings, Leads and Outbox tabs" },
            { term: "Google Apps Script", text: "Approval menu, form tracking and daily report email" },
            { term: "WhatsApp Cloud API", text: "Messages in and approved replies out" },
            { term: "GoHighLevel", text: "Optional CRM sync for each lead" },
            { term: "Vitest", text: "19 tests with a scripted stand-in for Claude, so they cost nothing to run" },
            { term: "Railway", text: "Hosts the server" },
          ],
        },
      ],
    },
  },
  {
    title: "SEO Ops Toolkit",
    short: "SEO Ops Toolkit",
    tags: ["Automation", "Chrome extensions", "Internal tools"],
    summary:
      "Five Chrome extensions that turn repetitive SEO and domain checks into batch runs: backlinks, Google searches, index counts, Maps ratings and registrar audits.",
    meta: "JavaScript, Chrome Manifest V3, Airtable API",
    problem: "Hundreds of domains and links checked by hand, one tab at a time",
    fix: "Batch runners that open pages, read the result and export CSV or write to Airtable",
    result: "Lists of hundreds run unattended; a 500-link ratings run takes about two hours",
    links: [{ label: "Source", href: "https://github.com/jerwinIT/seo-chrome-extensions" }],
    caseStudy: {
      pitch:
        "Internal tools I built at SerpNames to automate the browser work behind link building and domain management. Each one takes a list, works through it in the browser, and hands back a clean result.",
      hero: "ext-backlink",
      overview:
        "Five Manifest V3 extensions in plain JavaScript, with no build step and no external libraries. Everything runs in the browser; Airtable is the only outside service, and only for the tools that sync with it.",
      problem:
        "The team checked backlinks, Google results, indexed page counts and Maps ratings by opening each page and copying values into Airtable. Slow, easy to get wrong, and impossible to repeat every week.",
      solution:
        "Paste or import a list, press Start, and the tool works through it in batches with delays, retries and saved progress, then exports a CSV or writes the results straight back to Airtable.",
      sections: [
        {
          kind: "tools",
          heading: "The tools",
          tools: [
            {
              name: "Backlink Checker",
              surface: "Full tab",
              text: "Checks a list of pages that should link to a site, and reports whether the link is really there.",
              points: [
                "HTTP status, redirects and timeouts per page",
                "Anchor text, rel (dofollow, nofollow, sponsored) and whether the link is visible",
                "Export to CSV",
              ],
              shot: "ext-backlink",
            },
            {
              name: "Index Checker",
              surface: "Side panel",
              text: "Runs a site: search per domain for its indexed page count, plus an optional name search for rank and ranking page.",
              points: [
                "Maps results to Airtable columns and writes back after each search",
                "Random delay between searches; waits if Google shows a CAPTCHA",
                "Retry failed domains without rerunning the rest",
              ],
              shot: "ext-index",
              tall: true,
            },
            {
              name: "GMB Ratings Scraper",
              surface: "Side panel",
              text: "Reads the star rating and review count from a list of Google Maps links exported from Airtable.",
              points: [
                "Queue with random delays, retries, pause and resume",
                "Progress survives closing Chrome",
                "Results and failures exported as CSV ready for Airtable import",
              ],
              shot: "ext-gmb",
              tall: true,
            },
            {
              name: "Bulk Domain Search",
              surface: "Popup",
              text: "Works through a long domain list on Google in batches of 5 to 20 tabs, in name, root or site: mode.",
              points: [
                "Progress tracked per search mode and saved between sessions",
                "Highlights the domain on each results page",
                "Stops on its own when Google shows a CAPTCHA",
              ],
              shot: "ext-bulk-search",
              tall: true,
            },
            {
              name: "Domain Audit",
              surface: "Full tab",
              text: "Compares the Airtable master list with each registrar account and shows which domains are missing.",
              points: [
                "Cleans URLs, www. and paths before matching",
                "Per-registrar summary with missing domains to copy or download",
                "Flags duplicates and lines it can't read",
              ],
              shot: "ext-domain-audit",
              tall: true,
            },
          ],
        },
        {
          kind: "workflow",
          heading: "How a run works",
          steps: [
            { term: "Load", text: "Paste a list or import an Airtable CSV" },
            { term: "Queue", text: "Background worker saves progress to storage" },
            { term: "Visit", text: "Open each page in a tab, with delays" },
            { term: "Read", text: "Content script extracts the values" },
            { term: "Deliver", text: "Export CSV or write back to Airtable" },
          ],
        },
        {
          kind: "stack",
          heading: "Engineering decisions",
          items: [
            { term: "Report, don't guess", text: "When a page layout changes or a value is missing, the row is marked failed with a reason instead of filled with a guess" },
            { term: "Polite by default", text: "Random delays, small batches and a stop on CAPTCHA keep runs from getting blocked" },
            { term: "Resumable runs", text: "The queue lives in chrome.storage, so a closed panel or browser restart picks up where it left off" },
            { term: "No build step", text: "Plain JavaScript anyone on the team can read, edit and reload from chrome://extensions" },
            { term: "Airtable as the source", text: "Tools read from and write to the same base the team already works in" },
            { term: "Least access", text: "Each extension asks only for the hosts and permissions its job needs" },
          ],
        },
        {
          kind: "stack",
          heading: "Tech stack",
          items: [
            { term: "Chrome Manifest V3", text: "Service workers, content scripts, side panel and popup" },
            { term: "chrome.tabs and chrome.scripting", text: "Open pages and read values from the live DOM" },
            { term: "chrome.storage and alarms", text: "Saved queues, settings and progress" },
            { term: "Airtable REST API", text: "Load records from a view and update result columns" },
            { term: "Plain JavaScript, HTML and CSS", text: "No libraries, no bundler" },
          ],
        },
      ],
    },
  },
];
