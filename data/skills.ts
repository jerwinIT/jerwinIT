/* Skills and education. `skills` renders as the skills.json code block;
   `skillProof` is the "where it was used" line for hover and focus. */

export const skills: { key: string; items: string[] }[] = [
  { key: "frontend", items: ["React", "Next.js", "TypeScript", "Tailwind", "shadcn/ui"] },
  { key: "backend", items: ["Node.js", "Express", "FastAPI", "Laravel", "Prisma"] },
  { key: "data", items: ["PostgreSQL", "PostGIS", "MySQL", "Supabase"] },
  { key: "testing", items: ["Playwright", "Pytest", "Postman", "OWASP ZAP"] },
  { key: "automation_ai", items: ["n8n", "LLM APIs", "Chrome extensions"] },
  { key: "ship", items: ["Docker", "Vercel", "Firebase", "GitHub", "Jira"] },
  { key: "languages", items: ["JavaScript", "TypeScript", "Python", "PHP"] },
];

export const skillProofIdle = "Hover or tab to a tool to see where I used it.";

/** [where, what] for each tool that has a story behind it */
export const skillProof: Record<string, [string, string]> = {
  React: ["CAIST", "Frontend of the four-module student portal (Next.js)"],
  "Next.js": ["CAIST", "Led the frontend of a four-module enterprise student portal"],
  "shadcn/ui": ["CAIST", "Component system for the student portal frontend"],
  "Node.js": ["Tech Executive Labs", "Set up the backend, file structure and environment config"],
  Express: ["Tech Executive Labs", "Backend with rate limiting and request guards"],
  FastAPI: ["CAIST", "Integrated the portal frontend with FastAPI services"],
  Playwright: ["CAIST", "Wrote 40+ end-to-end tests"],
  Pytest: ["CAIST", "Wrote 5 API tests"],
  "OWASP ZAP": ["CAIST", "Security testing that caught a high-severity vulnerability before launch"],
  "Chrome extensions": ["SerpNames", "Part of five internal tools built with AI-assisted development"],
  n8n: ["In development", "Scheduled workflows in the Personal Work Assistant"],
  "LLM APIs": ["In development", "Morning briefing summaries in the Personal Work Assistant"],
};

export const education: { term: string; text: string }[] = [
  {
    term: "Education",
    text: "BS IT, Service Management, Batangas State University TNEU Lipa, 2022 to 2026. Cum laude, Dean's Lister, 3rd place CICS Week UI/UX competition.",
  },
  {
    term: "Certificates",
    text: "Red Hat OpenShift AI (AI262F) and Java EE (AD183), 2025. Vercel Next.js App Router, 2025. Udemy Full-Stack Bootcamp, 2026.",
  },
  { term: "Also", text: "Figma, technical documentation, SEO research in Ahrefs, Airtable." },
];
