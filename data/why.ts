export type WhyItem = { area: string; title: string; text: string };

export const whyIntro = {
  kicker: "Why hire me",
  title: "I turn ideas into reliable software and practical solutions.",
  intro:
    "From automating business workflows to engineering full-stack applications, here’s what I bring to a team.",
};

export const whyItems: WhyItem[] = [
  {
    area: "AI & Automation",
    title: "I turn ideas into working tools.",
    text: "At SerpNames, I developed four internal productivity tools, including Chrome extensions, using AI-assisted development. I transformed ideas into practical solutions that automate manual tasks and improve business workflows.",
  },
  {
    area: "Software Engineering",
    title: "I build software with reliability in mind.",
    text: "At CAIST, I led frontend development of a four-module enterprise student portal using Next.js and shadcn/ui, integrating FastAPI services. I developed 40+ Playwright end-to-end tests, five Pytest API tests, and conducted OWASP ZAP security testing that uncovered a high-severity vulnerability before deployment.",
  },
  {
    area: "Full-Stack Development",
    title: "I understand how applications work end to end.",
    text: "I’ve worked with Next.js, Node.js, Express.js, and FastAPI, from building frontend interfaces to establishing backend foundations, organizing scalable architectures, and integrating services.",
  },
  {
    area: "Ownership & Collaboration",
    title: "I take ownership beyond the code.",
    text: "I’ve led frontend development, contributed to enterprise projects, and worked in remote teams and business operations. I document technical decisions, communicate progress, and build with maintainability in mind so others can confidently continue the work.",
  },
];
