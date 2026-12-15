import type { CSSProperties, ReactNode } from "react";
import type { ScreenKey } from "@/data/projects";

/* Mock "screens" in the case studies: sample data drawn in HTML, not images.
   `hero` adds the large top-of-case-study style; the Projects hover preview
   renders the same screen without it. */

const cssVar = (name: string, value: string) => ({ [name]: value }) as CSSProperties;

function Frame({
  label,
  hero,
  className,
  bodyClass,
  children,
}: {
  label: string;
  hero?: boolean;
  className?: string;
  bodyClass?: string;
  children: ReactNode;
}) {
  const cls = ["screen", hero && "screen--hero", className].filter(Boolean).join(" ");
  return (
    <figure className={cls}>
      <div className="screen__bar">
        <i></i>
        <i></i>
        <i></i>
        <span>{label}</span>
      </div>
      <div className={bodyClass ? `screen__body ${bodyClass}` : "screen__body"}>{children}</div>
    </figure>
  );
}

export default function ProjectScreen({ id, hero = false }: { id: ScreenKey; hero?: boolean }) {
  switch (id) {
    case "caist-empty":
      // Empty on purpose: screenshots need the university's permission first.
      return (
        <Frame label="Student portal" hero={hero} className="pv-shot-empty">
          <p>Add screenshots of the portal here, with the university&#39;s permission.</p>
        </Frame>
      );

    case "assistant-briefing":
      return (
        <Frame label="Morning briefing" hero={hero} bodyClass="m-brief">
          <p className="m-brief__hi">Good morning, Jerwin. Three things need you first.</p>
          <p className="m-brief__ai">
            <b>Summary</b>The design review moved to 10:00. One pull request has waited two days,
            and two domains expire this week. Start with the review, then the renewals.
          </p>
          <ul className="m-list">
            <li>
              <span className="m-dot m-dot--amber"></span>Review pull request #42<em>waiting 2 days</em>
            </li>
            <li>
              <span className="m-dot"></span>Design review<em>10:00</em>
            </li>
            <li>
              <span className="m-dot m-dot--teal"></span>Renew 2 domains<em>expire Friday</em>
            </li>
          </ul>
        </Frame>
      );

    case "assistant-notifications":
      return (
        <Frame label="Notifications" hero={hero} bodyClass="m-toasts">
          <p className="m-toast">
            <b>Follow-up due</b>Reply to the client about the DNS change
          </p>
          <p className="m-toast m-toast--amber">
            <b>Stalled task</b>API docs have not moved in 3 days
          </p>
          <p className="m-toast">
            <b>Captured</b>Note added to today
          </p>
        </Frame>
      );

    case "assistant-recap":
      return (
        <Frame label="End of day" hero={hero} bodyClass="m-recap">
          <p>
            <b>Done</b>
            <span className="m-meter">
              <i style={cssVar("--v", "72%")}></i>
            </span>
            8 tasks
          </p>
          <p>
            <b>Carry over</b>
            <span className="m-meter">
              <i style={cssVar("--v", "28%")}></i>
            </span>
            3 tasks
          </p>
          <p className="m-recap__note">Tomorrow starts with the API docs.</p>
        </Frame>
      );

    case "monitor-health":
      return (
        <Frame label="App health" hero={hero}>
          <div className="m-kpis">
            <p>
              <b>96%</b>tests passing
            </p>
            <p>
              <b>0</b>high-severity findings
            </p>
            <p>
              <b>184 ms</b>median API response
            </p>
          </div>
          <div className="m-bars" aria-hidden="true">
            {["82%", "90%", "64%", "88%", "93%", "91%", "95%", "97%", "94%", "96%", "98%", "96%"].map(
              (h, i) => (
                <i key={i} style={cssVar("--h", h)} className={i === 2 ? "is-fail" : undefined}></i>
              )
            )}
          </div>
          <p className="m-caption">Pass rate per scheduled run, last 12 runs</p>
        </Frame>
      );

    case "monitor-failed-test":
      return (
        <Frame label="Failed test" hero={hero} bodyClass="m-log">
          <p className="is-fail">FAIL checkout.spec.ts &gt; pays with saved card</p>
          <p>expected &quot;Order confirmed&quot;</p>
          <p>received &quot;Payment declined&quot;</p>
          <p className="is-dim">screenshot and trace attached</p>
        </Frame>
      );

    case "monitor-scan":
      return (
        <Frame label="Security scan" hero={hero} bodyClass="m-findings">
          <p>
            <span className="m-sev m-sev--high">High</span>0 findings
          </p>
          <p>
            <span className="m-sev m-sev--med">Medium</span>2 findings
          </p>
          <p>
            <span className="m-sev">Low</span>5 findings
          </p>
        </Frame>
      );
  }
}
