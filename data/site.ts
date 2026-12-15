/* Contact details, links and the section list used by the nav,
   the keyboard shortcuts and the command palette. */

export const site = {
  name: "Jerwin Peria",
  fullName: "Jerwin Louise Peria",
  role: "Full-stack developer, web apps and automation",
  place: "Batangas, Philippines",
  badge: "BS IT, cum laude",
  availability: "Full-time or remote",
  email: "jerwinperiait@gmail.com",
  phone: { href: "tel:+639930614298", label: "+63 993 061 4298" },
  github: { href: "https://github.com/jerwinIT", label: "github.com/jerwinIT" },
  // TODO: replace with your LinkedIn profile URL (placeholder, as on the static site)
  linkedin: "https://www.linkedin.com/",
  resume: "/assets/Jerwin_Peria_Resume.pdf",
  portrait: {
    src: "/assets/jerwin.png",
    alt: "Portrait of Jerwin Peria in a dark suit",
  },
  logo: "/assets/jlp-logo.png",
  copyright: "© 2026 Jerwin Louise Peria",
} as const;

export type Section = {
  /** id of the section element, without the "#" */
  id: string;
  label: string;
  /** shown under the nav while hovering or focusing the link */
  hint: string;
};

export const sections: Section[] = [
  { id: "top", label: "Overview", hint: "Headline and key numbers" },
  { id: "why", label: "Why hire me", hint: "Four strengths, with examples" },
  { id: "projects", label: "Projects", hint: "3 builds, CAIST portal featured" },
  { id: "experience", label: "Experience", hint: "3 roles since 2025" },
  { id: "build", label: "How I build", hint: "6 steps, with code examples" },
  { id: "skills", label: "Skills", hint: "Tools, education and certificates" },
  { id: "contact", label: "Contact", hint: "Email, form and common questions" },
];

export const navIdleHint = "Press 1–7 to jump, ? for shortcuts";
