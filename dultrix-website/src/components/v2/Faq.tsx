"use client";

import { useState } from "react";

const faqs = [
  {
    q: "How much does a website or app cost?",
    a: "It depends on what you need. A simple company website costs far less than a custom booking system or mobile app. Tell us about your project and we will send you a free, written quote before any work starts.",
  },
  {
    q: "How long does a project take?",
    a: "A company website usually takes a few weeks. Larger web systems and mobile apps take a few months. Your quote includes a timeline so you know when to expect each stage.",
  },
  {
    q: "Do you work with businesses outside Galle?",
    a: "Yes. We work with clients across Sri Lanka and overseas, over phone, WhatsApp, video calls and email.",
  },
  {
    q: "What happens after my website goes live?",
    a: "We stay with you. We fix issues, make updates and add new features as your business grows.",
  },
  {
    q: "Will I own the website and the code?",
    a: "Yes. The source code, designs and accounts are yours from day one, documented so any developer can work on them later.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <div className="d2-faq">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className={`d2-faq-item${isOpen ? " is-open" : ""}`} data-reveal>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                {f.q}
                <span className="d2-faq-icon" aria-hidden="true" />
              </button>
            </h3>
            <div className="d2-faq-panel" id={`faq-${i}`} role="region" aria-hidden={!isOpen}>
              <div>
                <p>{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
