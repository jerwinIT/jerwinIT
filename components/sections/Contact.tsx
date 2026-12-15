"use client";

import { useRef, useState, type FocusEvent, type FormEvent } from "react";
import { contactIntro, faq, formMessages } from "@/data/contact";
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

/* Contact form: validate, then open the email app with the message filled in. */
function ContactForm() {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const check = (name: Field, value: string) => {
    const msg = rules[name](value);
    setErrors((e) => ({ ...e, [name]: msg }));
    return !msg;
  };

  const invalid = (name: Field): "true" | "false" | undefined =>
    errors[name] === undefined ? undefined : errors[name] ? "true" : "false";

  type Control = HTMLInputElement | HTMLTextAreaElement;
  const handlers = (name: Field) => ({
    onBlur: (e: FocusEvent<Control>) => {
      if (e.currentTarget.value) check(name, e.currentTarget.value);
    },
    onInput: (e: FormEvent<Control>) => {
      if (errors[name]) check(name, e.currentTarget.value);
    },
    "aria-invalid": invalid(name),
  });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const control = (n: Field) => form.elements.namedItem(n) as Control;
    const bad = fields.filter((n) => !check(n, control(n).value));
    if (bad.length) {
      control(bad[0]).focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form)) as Record<Field, string>;
    const text = `${data.message}\n\n${data.name}\n${data.email}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(
      `Portfolio inquiry from ${data.name}`
    )}&body=${encodeURIComponent(text)}`;
  };

  return (
    <form className="form" id="contact-form" noValidate onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="f-name">Name</label>
        <input
          id="f-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          aria-describedby="f-name-err"
          {...handlers("name")}
        />
        <p className="field__err" id="f-name-err">
          {errors.name}
        </p>
      </div>
      <div className="field">
        <label htmlFor="f-email">Email</label>
        <input
          id="f-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-describedby="f-email-err"
          {...handlers("email")}
        />
        <p className="field__err" id="f-email-err">
          {errors.email}
        </p>
      </div>
      <div className="field">
        <label htmlFor="f-msg">What should I know?</label>
        <textarea id="f-msg" name="message" rows={4} required aria-describedby="f-msg-err" {...handlers("message")}></textarea>
        <p className="field__err" id="f-msg-err">
          {errors.message}
        </p>
      </div>
      <button className="btn btn--block" type="submit">
        Write email
      </button>
      <p className="form__note">Opens your email app with this message filled in.</p>
    </form>
  );
}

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
      <div className="pv-two">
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
