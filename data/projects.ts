/* Projects: the list rows on the page and the case studies in the modal.
   The mock "screens" (sample briefing, dashboards, logs) are drawn by
   components/ProjectScreens.tsx; here they are referenced by key. */

export type ScreenKey =
  | "caist-empty"
  | "assistant-briefing"
  | "assistant-notifications"
  | "assistant-recap"
  | "monitor-health"
  | "monitor-failed-test"
  | "monitor-scan";

export type Term = { term: string; text: string };

export type CaseSection =
  | { kind: "architecture"; heading: string }
  | { kind: "stack"; heading: string; items: Term[] }
  | { kind: "screens"; heading: string; shots: ScreenKey[]; note: string }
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
  /** the featured row also shows the architecture diagram */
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

const screensNote =
  "Concept screens with sample data. Real screenshots replace these when the build ships.";

export const projectsIntro = {
  title: "Projects",
  intro: "Web applications I've shipped, and the automation tools I'm building now.",
};

export const archCaption =
  "How the portal fits together. Four modules share one frontend; tests run at every layer.";

export const projects: Project[] = [
  {
    title: "CAIST Enterprise Student Portal",
    short: "Student Portal",
    tags: ["Web app"],
    summary: "A four-module university portal. I led the frontend and the testing.",
    meta: "Next.js, shadcn/ui, FastAPI, Playwright",
    problem: "Four modules needed a consistent frontend and reliable testing",
    fix: "Next.js and shadcn/ui frontend, covered by 40+ Playwright end-to-end tests",
    result: "A high-severity vulnerability caught before launch",
    feature: true,
    caseStudy: {
      pitch:
        "A four-module enterprise student portal for the Center for Artificial Intelligence and Smart Technologies at Batangas State University. I led the frontend and the testing.",
      // left empty on purpose until screenshots are cleared with the university
      hero: "caist-empty",
      overview:
        "An internship project spanning the full SDLC: a Next.js and shadcn/ui frontend on FastAPI services, with technical architecture documentation.",
      problem:
        "Four modules needed a consistent, maintainable frontend and reliable testing before going to production.",
      solution:
        "Shared responsive interfaces, 40+ Playwright end-to-end tests, Pytest API tests and an OWASP ZAP scan that caught a high-severity vulnerability before launch.",
      sections: [
        { kind: "architecture", heading: "Architecture" },
        {
          kind: "stack",
          heading: "Results",
          items: [
            { term: "40+", text: "Playwright end-to-end tests" },
            { term: "5", text: "Pytest API tests" },
            { term: "40+", text: "Manual test cases" },
            { term: "1", text: "High-severity vulnerability fixed before production" },
            { term: "Roadmap", text: "My AI chatbot proposal was selected for a future release" },
          ],
        },
        {
          kind: "workflow",
          heading: "Workflow",
          steps: [
            { term: "Plan", text: "Modules, users and architecture docs" },
            { term: "Design", text: "Responsive, consistent interfaces" },
            { term: "Build", text: "Next.js on FastAPI services" },
            { term: "Test", text: "Playwright, Pytest and manual cases" },
            { term: "Secure", text: "OWASP ZAP scan before launch" },
          ],
        },
        {
          kind: "stack",
          heading: "Tech stack",
          items: [
            { term: "Next.js", text: "Frontend for all four modules" },
            { term: "shadcn/ui", text: "Shared, accessible components" },
            { term: "FastAPI", text: "Backend services" },
            { term: "Playwright", text: "End-to-end tests" },
            { term: "Pytest", text: "API tests" },
            { term: "OWASP ZAP", text: "Security testing" },
          ],
        },
      ],
    },
  },
  {
    title: "Personal Work Assistant",
    short: "Work Assistant",
    tags: ["Web app", "AI"],
    summary: "Tells me what needs attention the moment my workday starts.",
    meta: "Next.js, n8n, LLM API",
    problem: "The first hour of the day goes to checking too many tools",
    fix: "One briefing that collects tasks, calendar and tickets, summarized by an LLM",
    result: "In development",
    caseStudy: {
      pitch:
        "A personal assistant that opens when my workday starts and tells me what needs my attention before I ask.",
      hero: "assistant-briefing",
      overview:
        "One screen that collects tasks, meetings, tickets and deadlines, writes a short plain-language briefing, and suggests an order of work.",
      problem:
        "Starting work means checking many places. Important things get missed, and the first hour goes to figuring out what matters.",
      solution:
        "Scheduled workflows pull from each tool, an LLM summarizes and ranks the results, and reminders arrive as desktop notifications.",
      sections: [
        {
          kind: "screens",
          heading: "Screens",
          shots: ["assistant-notifications", "assistant-recap"],
          note: screensNote,
        },
        {
          kind: "workflow",
          heading: "Workflow",
          steps: [
            { term: "Workday starts", text: "App opens on login" },
            { term: "Collect", text: "Calendar, GitHub, Jira, Airtable" },
            { term: "Summarize", text: "LLM writes the briefing" },
            { term: "Notify", text: "Reminders through the day" },
            { term: "Recap", text: "What's done, what carries over" },
          ],
        },
        {
          kind: "stack",
          heading: "Tech stack",
          items: [
            { term: "Next.js and TypeScript", text: "Briefing screen and quick capture" },
            { term: "n8n", text: "Scheduled pulls from each tool" },
            { term: "LLM API", text: "Summary and suggested order of work" },
            { term: "Supabase", text: "Tasks, notes and history" },
            { term: "Chrome extension", text: "Opens the briefing at start of day" },
          ],
        },
      ],
    },
  },
  {
    title: "Quality and Security Monitor",
    short: "Quality Monitor",
    tags: ["Automation"],
    summary: "Tests web apps on a schedule and reports what broke.",
    meta: "Playwright, OWASP ZAP, FastAPI",
    problem: "Regressions and security gaps are found after release",
    fix: "Scheduled Playwright, API and OWASP ZAP checks with alerts",
    result: "In development",
    caseStudy: {
      pitch:
        "A dashboard that keeps testing web apps for bugs and vulnerabilities, and tells the team what broke before users find out.",
      hero: "monitor-health",
      overview:
        "A health dashboard for web apps: scheduled end-to-end tests, API checks and security scans, with history and alerts in one place.",
      problem:
        "Teams test by hand or only before release, so regressions and security gaps slip through, and nobody has one view of app health.",
      solution:
        "Tests and scans run on a schedule. Failures come with screenshots and logs, and an alert goes out the moment something breaks.",
      sections: [
        {
          kind: "screens",
          heading: "Screens",
          shots: ["monitor-failed-test", "monitor-scan"],
          note: screensNote,
        },
        {
          kind: "workflow",
          heading: "Workflow",
          steps: [
            { term: "Schedule", text: "GitHub Actions on a timer" },
            { term: "Test", text: "Playwright and Pytest suites" },
            { term: "Scan", text: "OWASP ZAP baseline" },
            { term: "Record", text: "Results, screenshots, logs" },
            { term: "Alert", text: "Email, Slack or the assistant" },
          ],
        },
        {
          kind: "stack",
          heading: "Tech stack",
          items: [
            { term: "Playwright", text: "Smoke and end-to-end tests" },
            { term: "Pytest", text: "API checks and response times" },
            { term: "OWASP ZAP in Docker", text: "Security baseline scans" },
            { term: "FastAPI and PostgreSQL", text: "Results store and API" },
            { term: "Next.js", text: "Health dashboard" },
            { term: "GitHub Actions", text: "Scheduling" },
          ],
        },
      ],
    },
  },
];
