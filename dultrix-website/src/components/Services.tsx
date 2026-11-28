"use client";

import { useState } from "react";

const services = [
  {
    title: "Web platforms",
    summary: "Websites and web apps that load fast and work on every screen.",
    detail:
      "Marketing sites, customer portals, online stores and dashboards, built on modern frameworks with search, accessibility and performance handled from day one.",
    includes: ["Company websites", "Customer portals", "E-commerce", "Admin dashboards"],
  },
  {
    title: "Mobile apps",
    summary: "iOS and Android apps your customers keep on their home screen.",
    detail:
      "One shared codebase for both platforms when that saves you money, native code when the app needs it. We also handle store listings, review and release.",
    includes: ["iOS and Android", "Offline support", "Push notifications", "App Store release"],
  },
  {
    title: "UI/UX design",
    summary: "Interfaces people understand without a manual.",
    detail:
      "We talk to your users, sketch the flows, and hand you a clickable prototype to test before a line of production code is written.",
    includes: ["User research", "Wireframes", "Clickable prototypes", "Design systems"],
  },
  {
    title: "Enterprise software",
    summary: "Internal tools that replace spreadsheets and paperwork.",
    detail:
      "Inventory, HR, booking and reporting systems shaped around how your team already works, with roles and permissions so everyone sees what they need.",
    includes: ["Internal tools", "Role-based access", "Reporting", "Data migration"],
  },
  {
    title: "Automation & integrations",
    summary: "Your systems talking to each other, without copy and paste.",
    detail:
      "We connect payment gateways, CRMs, accounting software and third-party APIs, and automate the repetitive steps in between.",
    includes: ["API integrations", "Payment gateways", "Workflow automation", "AI features"],
  },
];

export default function Services() {
  const [open, setOpen] = useState(0);

  return (
    <section className="section services" id="services" aria-labelledby="services-title">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title" id="services-title">
            What we build
          </h2>
          <p className="section-intro">
            Five things we do every week. Most projects use two or three of them together.
          </p>
        </div>

        <ul className="service-list">
          {services.map((s, i) => {
            const isOpen = open === i;
            const panelId = `service-panel-${i}`;
            return (
              <li key={s.title} className={`service${isOpen ? " is-open" : ""}`}>
                <h3 className="service-heading">
                  <button
                    type="button"
                    className="service-toggle"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="service-title">{s.title}</span>
                    <span className="service-summary">{s.summary}</span>
                    <span className="service-icon" aria-hidden="true" />
                  </button>
                </h3>
                <div className="service-panel" id={panelId} role="region" aria-label={s.title} aria-hidden={!isOpen}>
                  <div className="service-panel-inner">
                    <p className="service-detail">{s.detail}</p>
                    <ul className="tag-list" aria-label={`${s.title} includes`}>
                      {s.includes.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
