"use client";

import { useState } from "react";
import { site } from "@/config/site";

const projectTypes = ["Website", "Web app", "Mobile app", "Internal tool", "Not sure yet"];

type Props = {
  className?: string;
  emailButtonClass?: string;
  whatsappButtonClass?: string;
};

/** Contact form that hands the message to the visitor's email app or WhatsApp. */
export default function ContactForm({
  className = "contact-form",
  emailButtonClass = "btn btn-signal",
  whatsappButtonClass = "btn btn-outline-light",
}: Props) {
  const [status, setStatus] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const via = submitter?.value === "whatsapp" ? "whatsapp" : "email";

    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const type = String(data.get("type") ?? "");
    const message = String(data.get("message") ?? "");

    if (via === "whatsapp") {
      const text = `Hi Dultrix, I'm ${name} (${email}).\nProject type: ${type}\n\n${message}`;
      window.open(`${site.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      setStatus("WhatsApp should now be open with your message ready to send.");
      return;
    }

    const subject = `New project: ${type} from ${name}`;
    const body = `${message}\n\nName: ${name}\nEmail: ${email}\nProject type: ${type}`;
    window.location.href = `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("Your email app should now be open with the message ready to send.");
  };

  return (
    <form className={className} onSubmit={handleSubmit}>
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
      <div className="form-actions">
        <button className={emailButtonClass} type="submit" value="email">
          Send by email
        </button>
        <button className={whatsappButtonClass} type="submit" value="whatsapp">
          Send on WhatsApp
        </button>
      </div>
      <p className="form-status" role="status">
        {status}
      </p>
    </form>
  );
}
