export const contactIntro = {
  title: "Have something to build?",
  intro:
    "I'm open to full-stack, frontend and internal tooling roles, full-time or remote. Tell me about the product or the problem and I'll reply with how I'd approach it.",
};

export const faq: { q: string; a: string }[] = [
  {
    q: "Are you open to remote work?",
    a: "Yes. I work remotely now and send written updates so nobody has to chase me for status.",
  },
  {
    q: "What roles are you looking for?",
    a: "Full-stack or frontend development, internal tools, and automation.",
  },
  {
    q: "Can I speak to a reference?",
    a: "Yes. Supervisor and professor references are available on request.",
  },
];

/** What the message is about. The chosen label goes in the email subject. */
export const topics: { id: string; label: string; placeholder: string }[] = [
  {
    id: "role",
    label: "A full-time role",
    placeholder: "The team, the stack, and what the first few months would look like…",
  },
  {
    id: "project",
    label: "A freelance project",
    placeholder: "What you want built, who it's for, and when you'd like it live…",
  },
  {
    id: "automation",
    label: "Automation or AI",
    placeholder: "The repetitive work you'd like gone, and the tools it runs through today…",
  },
  {
    id: "other",
    label: "Something else",
    placeholder: "Whatever's on your mind…",
  },
];

/** Longest message the form and the API accept */
export const messageMax = 2000;

/** Contact form validation messages */
export const formMessages = {
  name: "Enter your name.",
  emailEmpty: "Enter your email.",
  emailInvalid: "Enter a full email address, like name@company.com.",
  message: "Add a sentence about the product or role.",
  failed: "That didn't send. Try again, or email me directly at",
};
