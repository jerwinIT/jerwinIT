import { screens, type ScreenKey } from "@/data/projects";

/* A screenshot in a browser-style frame. `hero` adds the large
   top-of-case-study style; the Projects hover preview renders it without. */
export default function ProjectScreen({ id, hero = false }: { id: ScreenKey; hero?: boolean }) {
  const s = screens[id];
  return (
    <figure className={hero ? "screen screen--hero screen--shot" : "screen screen--shot"}>
      <div className="screen__bar">
        <i></i>
        <i></i>
        <i></i>
        <span>{s.label}</span>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
      <img className="screen__img" src={s.src} alt={s.alt} loading={hero ? "eager" : "lazy"} decoding="async" />
    </figure>
  );
}
