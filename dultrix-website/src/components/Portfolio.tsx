"use client";

import { useInView } from "@/hooks/useInView";
import { projects, type Project } from "@/data/projects";
import { Mock } from "./ProjectMock";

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
