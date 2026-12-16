import { messageMax, topics } from "@/data/contact";
import { site } from "@/data/site";

/* POST /api/contact: checks the contact form and sends it to my inbox through
   Resend (https://resend.com/docs/api-reference/emails/send-email).

   Environment variables (set them in .env.local and in Vercel):
     RESEND_API_KEY      required, the "re_…" key from the Resend dashboard
     CONTACT_TO_EMAIL    where messages go; defaults to site.email
     CONTACT_FROM_EMAIL  the sender, on a domain verified in Resend, e.g.
                         "Portfolio <hello@yourdomain.com>". Defaults to Resend's
                         test sender, which only delivers to the address the
                         Resend account was created with. */

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const topicLabels = new Set(topics.map((t) => t.label));

// Best-effort limit per warm instance: 5 messages per address every 10 minutes.
const windowMs = 10 * 60 * 1000;
const perWindow = 5;
const recent = new Map<string, number[]>();

function limited(key: string) {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < windowMs);
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 1000) recent.clear();
  return hits.length > perWindow;
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not set");
    return Response.json({ error: "Mail is not configured." }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Spam trap: people never see this field. Pretend it worked.
  if (str(body.company)) return Response.json({ ok: true });

  const name = str(body.name).slice(0, 100);
  const email = str(body.email).slice(0, 200);
  const message = str(body.message);
  const topic = topicLabels.has(str(body.topic)) ? str(body.topic) : "Something else";

  if (!name || !emailPattern.test(email) || message.length < 10 || message.length > messageMax) {
    return Response.json({ error: "Check the form and try again." }, { status: 422 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) {
    return Response.json({ error: "Too many messages. Try again later." }, { status: 429 });
  }

  const to = process.env.CONTACT_TO_EMAIL || site.email;
  const from = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";
  const subject = `${topic}: message from ${name}`.replace(/[\r\n]+/g, " ");

  const text = `${message}\n\n${name}\n${email}\nTopic: ${topic}`;
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#111">
  <p style="margin:0 0 4px;color:#0f766e;font-size:12px;letter-spacing:.04em;text-transform:uppercase">${escape(topic)}</p>
  <p style="margin:0 0 16px"><b>${escape(name)}</b> &lt;<a href="mailto:${escape(email)}">${escape(email)}</a>&gt;</p>
  <div style="white-space:pre-wrap;border-left:3px solid #0d9488;padding-left:12px">${escape(message)}</div>
  <p style="margin:24px 0 0;color:#888;font-size:12px">Sent from the contact form on your portfolio. Reply to this email to answer ${escape(name)}.</p>
</div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], reply_to: email, subject, text, html }),
  });

  if (!res.ok) {
    console.error("[contact] Resend error", res.status, await res.text());
    return Response.json({ error: "The message didn't send." }, { status: 502 });
  }

  return Response.json({ ok: true });
}
