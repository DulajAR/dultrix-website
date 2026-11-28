"use client";

import { useInView } from "@/hooks/useInView";

type Project = {
  name: string;
  kind: string;
  text: string;
  features: string[];
  mock: "store" | "school" | "chat";
};

const projects: Project[] = [
  {
    name: "E-commerce platform",
    kind: "Web platform",
    text: "An online store with product catalogue, search, cart and card payments, plus an admin panel where staff manage orders and stock.",
    features: ["Catalogue & search", "Online payments", "Order management"],
    mock: "store",
  },
  {
    name: "School management system",
    kind: "Enterprise software",
    text: "Attendance, grades, timetables and fee tracking in one place, with separate views for administrators, teachers and parents.",
    features: ["Role-based access", "Timetables", "Parent portal"],
    mock: "school",
  },
  {
    name: "AI chat application",
    kind: "Automation & AI",
    text: "A chat assistant that answers questions from a company's own documents, so staff and customers get answers without waiting for a reply.",
    features: ["Document search", "Chat interface", "Admin analytics"],
    mock: "chat",
  },
];

function Block({ className, d }: { className: string; d: number }) {
  return <span className={`mock-block ${className}`} style={{ "--d": d } as React.CSSProperties} />;
}

function Mock({ type }: { type: Project["mock"] }) {
  if (type === "store") {
    return (
      <div className="mock mock-store">
        <Block className="m-bar" d={0} />
        <Block className="m-pill m-green" d={1} />
        {Array.from({ length: 6 }, (_, i) => (
          <span className="m-product" key={i}>
            <Block className="m-img" d={2 + i} />
            <Block className="m-line" d={3 + i} />
            <Block className="m-line m-short" d={4 + i} />
          </span>
        ))}
      </div>
    );
  }
  if (type === "school") {
    const filled = [0, 3, 6, 7, 10, 13, 15, 18];
    const accent = [6, 15];
    return (
      <div className="mock mock-school">
        <span className="m-side">
          {Array.from({ length: 5 }, (_, i) => (
            <Block className={`m-line${i === 1 ? " m-green" : ""}`} d={i} key={i} />
          ))}
        </span>
        <span className="m-grid">
          {Array.from({ length: 20 }, (_, i) => (
            <Block
              key={i}
              className={`m-cell${filled.includes(i) ? " m-filled" : ""}${accent.includes(i) ? " m-green" : ""}`}
              d={2 + (i % 5) + Math.floor(i / 5)}
            />
          ))}
        </span>
      </div>
    );
  }
  return (
    <div className="mock mock-chat">
      <Block className="m-bubble m-in" d={0} />
      <Block className="m-bubble m-out m-green" d={2} />
      <Block className="m-bubble m-in m-tall" d={4} />
      <Block className="m-bubble m-out m-green m-short" d={6} />
      <Block className="m-bubble m-in" d={7} />
      <span className="m-input">
        <Block className="m-field" d={8} />
        <Block className="m-send m-green" d={9} />
      </span>
    </div>
  );
}

function ProjectRow({ project }: { project: Project }) {
  const [ref, inView] = useInView<HTMLElement>(0.3);
  return (
    <article ref={ref} className={`project${inView ? " in-view" : ""}`}>
      <div className="project-screen" aria-hidden="true">
        <Mock type={project.mock} />
      </div>
      <div className="project-copy">
        <p className="project-kind">{project.kind}</p>
        <h3 className="project-name">{project.name}</h3>
        <p className="project-text">{project.text}</p>
        <ul className="tag-list" aria-label={`${project.name} features`}>
          {project.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default function Portfolio() {
  return (
    <section className="section work" id="work" aria-labelledby="work-title">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title" id="work-title">
            Recent work
          </h2>
          <p className="section-intro">Three products we have designed and built from scratch.</p>
        </div>
        <div className="project-list">
          {projects.map((p) => (
            <ProjectRow key={p.name} project={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
