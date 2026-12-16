export type MonthDate = { datetime: string; label: string };

export type Role = {
  company: string;
  from: MonthDate;
  /** "present" for a current role */
  to: MonthDate | "present";
  type: string;
  role: string;
  /** the number counts up from 0 when the timeline line reaches the role */
  stat: { value: number; suffix?: string; label: string };
  points: string[];
  /** optional photo shown under the points */
  photo?: { src: string; alt: string; caption: string };
};

export const roles: Role[] = [
  {
    company: "SerpNames",
    from: { datetime: "2026-07", label: "Jul 2026" },
    to: "present",
    type: "Full-time, remote",
    role: "IT / SEO Specialist",
    stat: { value: 5, label: "internal tools built with AI-assisted development" },
    points: [
      "Helped build an archive recovery app that automated a manual workflow.",
      "Built five internal tools, including Chrome extensions, with AI-assisted development.",
      "Audit domain inventories by reconciling registrar records with Airtable and marketplace listings.",
      "Run SEO research in Ahrefs, handle technical support, and lead link-building operations.",
    ],
  },
  {
    company: "CAIST, Batangas State University",
    from: { datetime: "2026-02", label: "Feb" },
    to: { datetime: "2026-05", label: "May 2026" },
    type: "Internship, on-site",
    role: "Frontend Development Lead",
    stat: { value: 40, suffix: "+", label: "Playwright end-to-end tests written" },
    points: [
      "Led the frontend of a four-module student portal in Next.js and shadcn/ui, on FastAPI services.",
      "Wrote 40+ Playwright end-to-end tests, 5 Pytest API tests and 40+ manual test cases.",
      "Found a high-severity vulnerability with OWASP ZAP before it reached production.",
      "Proposed an AI chatbot that was added to the project's roadmap.",
    ],
    photo: {
      src: "/assets/caist-team.webp",
      alt: "The CAIST internship team, about sixteen people, standing in front of the Action Center video wall.",
      caption: "With the CAIST team at the Action Center, Batangas State University.",
    },
  },
  {
    company: "Tech Executive Labs I.T. Solutions",
    from: { datetime: "2025-02", label: "Feb" },
    to: { datetime: "2025-04", label: "Apr 2025" },
    type: "Internship, remote",
    role: "Backend Developer",
    stat: { value: 2, label: "layers of API protection added before launch" },
    points: [
      "Set up the Node.js and Express backend, file structure and environment config.",
      "Added rate limiting and request guards so future endpoints start out protected.",
    ],
  },
];
