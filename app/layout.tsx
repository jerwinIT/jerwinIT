import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
// Same order as the static site: later files override earlier ones.
import "./styles.css";
import "./layout.css";
import "./nav.css";
import "./intro.css";
import "./mobile.css";

// styles.css builds --font and --mono from these two variables.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Jerwin Peria | Full-Stack Developer, Web Apps and Automation",
  description:
    "Full-stack developer who builds tested, secure web applications, with AI and automation where they help. Cum Laude IT graduate experienced in Next.js, FastAPI and Playwright.",
  openGraph: {
    title: "Jerwin Peria | AI Automation Specialist",
    description:
      "I build automation tools, integrate AI, and improve business processes through tested, secure software.",
    type: "website",
  },
  icons: { icon: { url: "/assets/favicon.svg", type: "image/svg+xml" } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A0E14",
};

const introScript = `(function(){var c=document.documentElement.classList;c.add("js");try{if(!sessionStorage.getItem("jlp-intro"))c.add("ld-on")}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        {/* "js" before React hydrates, as on the static site; "ld-on" shows the intro
            loader on the first visit of a browser session (components/Loader.tsx) */}
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="pv np">{children}</body>
    </html>
  );
}
