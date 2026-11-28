"use client";

import { useState } from "react";
import { site } from "@/config/site";

const projectTypes = ["Website", "Web app", "Mobile app", "Internal tool", "Not sure yet"];

export default function CTA() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const type = String(data.get("type") ?? "");
    const message = String(data.get("message") ?? "");
    const subject = `New project: ${type} from ${name}`;
    const body = `${message}\n\nName: ${name}\nEmail: ${email}\nProject type: ${type}`;
    window.location.href = `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <section className="section contact on-dark" id="contact" aria-labelledby="contact-title">
      <div className="container contact-grid">
        <div className="contact-copy">
          <h2 className="section-title" id="contact-title">
            Have a project in mind?
          </h2>
          <p className="section-intro">
            Tell us what you want to build and where you are stuck. We will reply with questions and a rough plan,
            and there is no cost to talk.
          </p>
          <p className="contact-direct">
            Prefer email? Write to <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </p>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="cf-name">Your name</label>
            <input id="cf-name" name="name" type="text" autoComplete="name" required />
          </div>
          <div className="field">
            <label htmlFor="cf-email">Email</label>
            <input id="cf-email" name="email" type="email" autoComplete="email" required />
          </div>
          <fieldset className="field">
            <legend>What are you building?</legend>
            <div className="chip-group">
              {projectTypes.map((t, i) => (
                <label key={t} className="chip">
                  <input type="radio" name="type" value={t} defaultChecked={i === 0} />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <label htmlFor="cf-message">A few lines about it</label>
            <textarea id="cf-message" name="message" rows={4} required />
          </div>
          <button className="btn btn-signal" type="submit">
            Send message
          </button>
          <p className="form-status" role="status">
            {sent ? "Your email app should now be open with the message ready to send." : ""}
          </p>
        </form>
      </div>
    </section>
  );
}
