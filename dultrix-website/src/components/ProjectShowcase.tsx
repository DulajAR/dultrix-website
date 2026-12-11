import Image from "next/image";
import type { Project, Shot } from "@/data/projects";

function Screen({ shot, sizes, className }: { shot: Shot; sizes: string; className: string }) {
  return (
    <Image
      className={className}
      src={shot.src}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      sizes={sizes}
      loading="lazy"
    />
  );
}

/** Real screenshots of a project, framed as a browser and phone, or as three phones. */
export function ProjectShowcase({ project }: { project: Project }) {
  if (project.device === "web") {
    const [desktop, phone] = project.shots;
    const address = project.link?.external ? new URL(project.link.href).host : project.name;
    return (
      <div className="d2-sc d2-sc-web">
        <div className="d2-sc-browser">
          <div className="d2-sc-bar" aria-hidden="true">
            <span />
            <span />
            <span />
            <i>{address}</i>
          </div>
          <Screen shot={desktop} className="d2-sc-img" sizes="(max-width: 900px) 90vw, 560px" />
        </div>
        {phone && (
          <div className="d2-sc-phone d2-sc-phone-front">
            <Screen shot={phone} className="d2-sc-img" sizes="(max-width: 900px) 30vw, 170px" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="d2-sc d2-sc-mobile">
      {project.shots.map((shot, i) => (
        <div key={shot.src} className={`d2-sc-phone d2-sc-phone-${i}`}>
          <Screen shot={shot} className="d2-sc-img" sizes="(max-width: 900px) 34vw, 200px" />
        </div>
      ))}
    </div>
  );
}
