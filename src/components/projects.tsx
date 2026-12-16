import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { mapLink } from "../content/company";
import { projects, type Project } from "../content/projects";
import { ProjectShowcase } from "./project-showcase";

function ProjectCards({ items }: { items: Project[] }) {
  return (
    <ul className="project-grid" role="list">
      {items.map(({ name, category, address, dates, image, alt, mapQuery }) => (
        <li className="project-card" key={name}>
          <div className="project-image">
            <Image
              src={`/media/projects/${image}.webp`}
              alt={alt}
              fill
              sizes="(max-width: 639px) 90vw, (max-width: 1440px) 45vw, 630px"
            />
          </div>
          <div className="project-card-copy">
            <div className="project-card-meta"><span>{category}</span><span>{dates}</span></div>
            <h3>{name}</h3>
            <p className="project-address">{address}</p>
            <a className="text-link" href={mapLink(mapQuery ?? address)} aria-label={`${name} kaardil`}>
              Kaardil <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Projects() {
  return (
    <section className="project-section" id="projektid" tabIndex={-1} aria-labelledby="projects-title">
      <div className="site-width section-space">
        <ProjectShowcase items={projects.slice(0, 3)} />
        <details className="projects-disclosure">
          <summary className="button button-secondary">
            <span className="projects-show">Vaata kõiki projekte</span>
            <span className="projects-hide">Näita vähem</span>
            <ArrowDown size={17} aria-hidden="true" />
          </summary>
          <ProjectCards items={projects.slice(3)} />
        </details>
      </div>
    </section>
  );
}
