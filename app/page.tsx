import SvgSprites from "@/components/SvgSprites";
import Loader from "@/components/Loader";
import Sidebar from "@/components/Sidebar";
import Hero from "@/components/sections/Hero";
import WhyHireMe from "@/components/sections/WhyHireMe";
import Projects from "@/components/sections/Projects";
import Experience from "@/components/sections/Experience";
import HowIBuild from "@/components/sections/HowIBuild";
import Skills from "@/components/sections/Skills";
import Contact from "@/components/sections/Contact";
import ProjectModal from "@/components/ProjectModal";
import CommandPalette from "@/components/CommandPalette";
import { site } from "@/data/site";

export default function Home() {
  return (
    <>
      <SvgSprites />
      <Loader />

      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div className="pv-shell">
        {/* Profile column (sticky on desktop), shortcut sheet and drawer scrim */}
        <Sidebar />

        {/* Scrolling content */}
        <main className="pv-main" id="main">
          <Hero />
          <WhyHireMe />
          <Projects />
          <Experience />
          <HowIBuild />
          <Skills />
          <Contact />
          <footer className="pv-foot">
            <p>{site.copyright}</p>
          </footer>
        </main>
      </div>

      <p className="visually-hidden" id="pv-announce" aria-live="polite"></p>

      <ProjectModal />
      <CommandPalette />
    </>
  );
}
