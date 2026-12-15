export type HeroStat = { value: string; label: string };

export const hero = {
  tagline: "I build intelligent software that transforms how businesses work.",
  meta: [
    { term: "Available for", value: "Full-time or remote", dot: true },
    { term: "Based in", value: "Batangas, Philippines", dot: false },
  ],
  sub: "Full-stack developer who develops web applications, integrates AI, and automates business workflows to",
  subStrong: "eliminate repetitive work and help businesses operate smarter.",
  stats: [
    { value: "4", label: "module enterprise student portal, frontend led" },
    { value: "40+", label: "end-to-end tests written" },
    // ‑ is a non-breaking hyphen, so "pre-launch" never wraps
    { value: "1", label: "high-severity vulnerability caught pre‑launch" },
  ] satisfies HeroStat[],
};
