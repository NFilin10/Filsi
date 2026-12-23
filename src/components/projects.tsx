import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { projectsPath } from "../content/company";
import { projects } from "../content/projects";
import { ProjectShowcase } from "./project-showcase";

export function Projects() {
  return (
    <section className="project-section" id="projektid" tabIndex={-1} aria-labelledby="projects-title">
      <div className="site-width section-space">
        <ProjectShowcase items={projects.slice(0, 3)} />
        <Link className="button button-secondary mt-6" href={projectsPath}>
          Vaata kõiki projekte <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
