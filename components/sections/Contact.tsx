"use client";

import { useRef, useState, type FocusEvent, type FormEvent } from "react";
import { contactIntro, faq, formMessages, messageMax, topics } from "@/data/contact";
import { site } from "@/data/site";
import { announce, copyText } from "@/lib/dom";
import SectionAnchor from "@/components/SectionAnchor";

type Field = "name" | "email" | "message";
const fields: Field[] = ["name", "email", "message"];

const rules: Record<Field, (v: string) => string> = {
  name: (v) => (v.trim() ? "" : formMessages.name),
  email: (v) =>
    !v.trim()
      ? formMessages.emailEmpty
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
        ? ""
        : formMessages.emailInvalid,
  message: (v) => (v.trim().length >= 10 ? "" : formMessages.message),
};

/* "Copy email": copies the address, or opens the mail app if copying fails. */
function CopyEmail() {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <button
      className={done ? "pv-mail__copy is-done" : "pv-mail__copy"}
      type="button"
      data-copy={site.email}
      onClick={async () => {
        if (await copyText(site.email)) {
          setDone(true);
          announce("Email copied");
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setDone(false), 1800);
        } else {
          window.location.href = "mailto:" + site.email;
        }
      }}
    >
      {done ? "Copied" : "Copy email"}
    </button>
  );
}

type Status = "idle" | "sending" | "sent" | "error";
type Control = HTMLInputElement | HTMLTextAreaElement;

/* Contact form, written like a note: pick a topic, finish the sentence with
   your name and email, add the details. It posts to /api/contact, which
   sends the message through Resend. */
function ContactForm() {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [topic, setTopic] = useState(topics[0].id);
  const [status, setStatus] = useState<Status>("idle");
  const [length, setLength] = useState(0);
  const [sent, setSent] = useState<{ name: string; email: string; at: Date } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const current = topics.find((t) => t.id === topic) ?? topics[0];

  const check = (name: Field, value: string) => {
    const msg = rules[name](value);
    setErrors((e) => ({ ...e, [name]: msg }));
    return !msg;
  };

  const invalid = (name: Field): "true" | "false" | undefined =>
    errors[name] === undefined ? undefined : errors[name] ? "true" : "false";

  const handlers = (name: Field) => ({
    onBlur: (e: FocusEvent<Control>) => {
      if (e.currentTarget.value) check(name, e.currentTarget.value);
    },
    onInput: (e: FormEvent<Control>) => {
      if (name === "message") setLength(e.currentTarget.value.length);
      if (errors[name]) check(name, e.currentTarget.value);
    },
    "aria-invalid": invalid(name),
  });

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const control = (n: Field) => form.elements.namedItem(n) as Control;
    const bad = fields.filter((n) => !check(n, control(n).value));
    if (bad.length) {
      control(bad[0]).focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, topic: current.label }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSent({ name: data.name.trim(), email: data.email.trim(), at: new Date() });
      setStatus("sent");
      announce("Message sent");
      form.reset();
      setLength(0);
    } catch {
      setStatus("error");
      announce("The message didn't send");
    }
  };

  if (status === "sent" && sent) {
    return (
      <div className="compose compose--sent" role="status">
        <div className="compose__bar" aria-hidden="true">
          <span className="compose__dots">
            <i></i>
            <i></i>
            <i></i>
          </span>
          <span>delivered</span>
        </div>
        <div className="compose__receipt">
          <span className="compose__tick" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <p className="compose__thanks">Thanks, {sent.name.split(" ")[0]}. It&rsquo;s in my inbox.</p>
          <p className="compose__then">
            I&rsquo;ll reply to <b>{sent.email}</b>, usually within a day.
          </p>
          <dl className="compose__log">
            <div>
              <dt>sent</dt>
              <dd>
                <time dateTime={sent.at.toISOString()}>{manilaStamp.format(sent.at)}</time> PHT
              </dd>
            </div>
            <div>
              <dt>about</dt>
              <dd>{current.label}</dd>
            </div>
          </dl>
          <button
            className="btn btn--quiet"
            type="button"
            onClick={() => {
              setStatus("idle");
              setSent(null);
              setErrors({});
            }}
          >
            Write another
          </button>
        </div>
      </div>
    );
  }

  const sentenceError = errors.name || errors.email;

  return (
    <form className="compose" id="contact-form" ref={formRef} noValidate onSubmit={onSubmit}>
      <div className="compose__bar" aria-hidden="true">
        <span className="compose__dots">
          <i></i>
          <i></i>
          <i></i>
        </span>
        <span>new message &rarr; jerwin</span>
        <span className="compose__eta">replies within a day</span>
      </div>

      <fieldset className="compose__step">
        <legend className="compose__label">
          <span>01</span> What&rsquo;s it about?
        </legend>
        <div className="compose__topics">
          {topics.map((t) => (
            <label key={t.id} className="compose__chip">
              <input
                type="radio"
                name="topic-choice"
                value={t.id}
                checked={topic === t.id}
                onChange={() => setTopic(t.id)}
              />
              <span>{t.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="compose__step">
        <p className="compose__label" aria-hidden="true">
          <span>02</span> Who&rsquo;s writing?
        </p>
        <p className="compose__sentence">
          Hi Jerwin, I&rsquo;m{" "}
          <label className="visually-hidden" htmlFor="f-name">
            Your name
          </label>
          <input
            id="f-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="your name"
            maxLength={100}
            required
            aria-describedby="f-sentence-err"
            {...handlers("name")}
          />{" "}
          and you can reach me at{" "}
          <label className="visually-hidden" htmlFor="f-email">
            Your email
          </label>
          <input
            id="f-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            maxLength={200}
            required
            aria-describedby="f-sentence-err"
            {...handlers("email")}
          />
          .
        </p>
        <p className="field__err" id="f-sentence-err">
          {sentenceError}
        </p>
      </div>

      <div className="compose__step">
        <label className="compose__label" htmlFor="f-msg">
          <span>03</span> The details
        </label>
        <div className="compose__body">
          <textarea
            id="f-msg"
            name="message"
            rows={5}
            maxLength={messageMax}
            placeholder={current.placeholder}
            required
            aria-describedby="f-msg-err f-msg-count"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) formRef.current?.requestSubmit();
            }}
            {...handlers("message")}
          ></textarea>
          <span className="compose__count" id="f-msg-count">
            {length}/{messageMax}
          </span>
        </div>
        <p className="field__err" id="f-msg-err">
          {errors.message}
        </p>
      </div>

      {/* Spam trap: hidden from people, filled in by bots */}
      <div className="compose__trap" aria-hidden="true">
        <label htmlFor="f-company">Company website</label>
        <input id="f-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" && (
        <p className="compose__fail" role="alert">
          {formMessages.failed}{" "}
          <a className="link" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          .
        </p>
      )}

      <div className="compose__foot">
        <p className="compose__hint">
          <kbd>Ctrl</kbd> <kbd>Enter</kbd> to send
        </p>
        <button className="btn compose__send" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </form>
  );
}

const manilaStamp = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export default function Contact() {
  return (
    <section className="pv-sec" id="contact" aria-labelledby="contact-title">
      <header className="pv-head">
        <h2 className="pv-h2" id="contact-title">
          {contactIntro.title}
          <SectionAnchor id="contact" label="Contact" />
        </h2>
        <p className="pv-intro">{contactIntro.intro}</p>
      </header>
      <div className="pv-mail">
        <a className="pv-mail__link" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        <CopyEmail />
      </div>
      <div className="pv-two pv-two--contact">
        <ContactForm />
        <div>
          <dl className="kv">
            <div>
              <dt>Email</dt>
              <dd>
                <a className="link" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a className="link" href={site.phone.href}>
                  {site.phone.label}
                </a>
              </dd>
            </div>
            <div>
              <dt>GitHub</dt>
              <dd>
                <a className="link" href={site.github.href} target="_blank" rel="noopener">
                  {site.github.label}
                </a>
              </dd>
            </div>
          </dl>
          <div className="faq">
            {faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
