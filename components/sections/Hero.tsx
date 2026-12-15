import { hero } from "@/data/hero";
import { site } from "@/data/site";

/* Overview */
export default function Hero() {
  return (
    <section className="pv-sec pv-hero hc" id="top" aria-labelledby="hero-title">
      <div className="hc__stage">
        <h1 className="hc__name" id="hero-title">
          {site.name}
        </h1>
        <figure className="hc__portrait">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, same markup as before */}
          <img src={site.portrait.src} alt={site.portrait.alt} width={1023} height={1160} fetchPriority="high" />
        </figure>
        <div className="hc__left">
          <p className="hc__tagline">{hero.tagline}</p>
          <div className="hx__actions">
            <a className="btn" href="#contact">
              Get in touch
            </a>
            <a className="btn btn--quiet" href={site.resume} target="_blank" rel="noopener">
              Resume
            </a>
          </div>
        </div>
        <div className="hc__right">
          <dl className="hc__meta">
            {hero.meta.map((m) => (
              <div key={m.term}>
                <dt>{m.term}</dt>
                <dd>
                  {m.dot && <span className="pv-status__dot" aria-hidden="true"></span>}
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="hc__sub">
            {hero.sub} <b>{hero.subStrong}</b>
          </p>
        </div>
      </div>
      <ul className="hx__stats" aria-label="Key achievements">
        {hero.stats.map((s) => (
          <li key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
