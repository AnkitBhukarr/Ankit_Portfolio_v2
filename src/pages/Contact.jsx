import React, { useState } from "react";
import emailjs from "emailjs-com";
import PageHeader from "../components/PageHeader";
import { Reveal, useLocalTime } from "../components/Motion";
import { PROFILE, SOCIALS } from "../data/profile";

const FIELDS = [
  { name: "name", label: "Your name", type: "text", autoComplete: "name" },
  { name: "contact", label: "Email or phone", type: "text", autoComplete: "email" },
  { name: "subject", label: "Subject", type: "text" },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", contact: "", subject: "", message: "" });
  const [status, setStatus] = useState({ kind: "", text: "" });
  const time = useLocalTime();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.contact || !form.subject || !form.message) {
      setStatus({ kind: "error", text: "Please fill in all fields." });
      return;
    }
    const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.contact);
    const isPhone = /^\+?[\d\s-]{7,}$/.test(form.contact);
    if (!isEmail && !isPhone) {
      setStatus({ kind: "error", text: "Please enter a valid email or phone number." });
      return;
    }
    setStatus({ kind: "busy", text: "Sending…" });
    emailjs
      .send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        { from_name: form.name, contact_info: form.contact, subject: form.subject, message: form.message },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      )
      .then(
        () => {
          setStatus({ kind: "ok", text: "Message sent — I’ll get back to you soon." });
          setForm({ name: "", contact: "", subject: "", message: "" });
        },
        (error) => {
          console.error("EmailJS failed", error);
          setStatus({ kind: "error", text: `Couldn’t send right now. Email me at ${PROFILE.email} instead.` });
        }
      );
  };

  return (
    <>
      <PageHeader title="Let’s talk." meta={`${PROFILE.campus.name} · ${time}`} />

      <section className="wrap page-body contact">
        <div className="contact-info">
          <Reveal>
            <p className="label">Email</p>
            <a href={`mailto:${PROFILE.email}`} className="contact-mail serif link-line" data-cursor="Write">
              {PROFILE.email}
            </a>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="label">Phone</p>
            <a href={`tel:${PROFILE.phone.replace(/\s/g, "")}`} className="link-line contact-line">{PROFILE.phone}</a>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="label">Elsewhere</p>
            <ul className="contact-socials">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="link-line">
                    {s.label} <span className="muted">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal as="form" className="contact-form" onSubmit={onSubmit} noValidate delay={0.1}>
          <p className="label">Or write here</p>
          {FIELDS.map((f) => (
            <label key={f.name} className="field">
              <span className="mono">{f.label}</span>
              <input
                type={f.type}
                name={f.name}
                value={form[f.name]}
                onChange={onChange}
                autoComplete={f.autoComplete}
                required
              />
            </label>
          ))}
          <label className="field">
            <span className="mono">Message</span>
            <textarea name="message" rows={5} value={form.message} onChange={onChange} required />
          </label>
          <div className="contact-submit">
            <button type="submit" className="btn solid" disabled={status.kind === "busy"}>
              Send message <span className="arrow">→</span>
            </button>
            {status.text && (
              <p className={`mono contact-status is-${status.kind}`} role="status">
                {status.text}
              </p>
            )}
          </div>
        </Reveal>
      </section>
    </>
  );
}
