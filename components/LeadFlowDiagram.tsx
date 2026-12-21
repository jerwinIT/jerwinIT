import { useId } from "react";

/* Rental Lead Agent: from a lead's message to an approved reply. Used in its
   case study. */
export default function LeadFlowDiagram() {
  const titleId = useId();
  return (
    <figure className="arch arch--flow">
      <svg viewBox="0 0 400 300" role="img" aria-labelledby={titleId}>
        <title id={titleId}>
          How a lead is handled: the message is saved first, then Claude works through five tools.
          search_listings and update_lead use the Google Sheet, which feeds the daily report.
          send_message and send_tenant_form save a draft to the Outbox, which a person approves before
          it goes out on WhatsApp. flag_for_human hands the lead to the team.
        </title>
        <g className="arch__edges">
          <path d="M130 34 H141" markerEnd="url(#arch-arrow)" />
          <path d="M257 34 H268" markerEnd="url(#arch-arrow)" />
          <path d="M327 52 V74" markerEnd="url(#arch-arrow)" />
          <path d="M73 172 V194" markerEnd="url(#arch-arrow)" />
          <path d="M200 172 V194" markerEnd="url(#arch-arrow)" />
          <path d="M327 134 V194" markerEnd="url(#arch-arrow)" />
          <path d="M73 232 V250" markerEnd="url(#arch-arrow)" />
          <path d="M200 232 V250" markerEnd="url(#arch-arrow)" />
          <path d="M257 270 H268" markerEnd="url(#arch-arrow)" />
        </g>
        <rect className="arch__lane" x="6" y="76" width="388" height="108" rx="12" />
        <text className="arch__lane-label" x="18" y="93">
          tools Claude can call
        </text>
        {nodes.map((n) => (
          <g key={n.label} className={n.key ? "arch__node arch__node--key" : "arch__node"}>
            <rect x={n.x} y={n.y} width="114" height={n.h ?? 36} rx="8" />
            <text x={n.x + 57} y={n.y + (n.h ?? 36) / 2 + 4}>
              {n.label}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        The lead is saved before the model runs, and by default no reply goes out until a person approves it.
      </figcaption>
    </figure>
  );
}

const nodes: { label: string; x: number; y: number; h?: number; key?: boolean }[] = [
  { label: "Lead message", x: 16, y: 16 },
  { label: "Save the lead", x: 143, y: 16 },
  { label: "Claude agent", x: 270, y: 16, key: true },
  { label: "search_listings", x: 16, y: 104, h: 30 },
  { label: "update_lead", x: 16, y: 142, h: 30 },
  { label: "send_message", x: 143, y: 104, h: 30 },
  { label: "send_tenant_form", x: 143, y: 142, h: 30 },
  { label: "flag_for_human", x: 270, y: 104, h: 30 },
  { label: "Google Sheet", x: 16, y: 196 },
  { label: "Outbox draft", x: 143, y: 196 },
  { label: "Team follows up", x: 270, y: 196 },
  { label: "Daily report", x: 16, y: 252 },
  { label: "Person approves", x: 143, y: 252, key: true },
  { label: "WhatsApp", x: 270, y: 252 },
];
