import { projects } from "../content/projects";
import { ProjectShowcase } from "./project-showcase";

export function Projects() {
  return (
    <section className="project-section" id="projektid" tabIndex={-1} aria-labelledby="projects-title">
      <div className="site-width section-space">
        <ProjectShowcase items={projects.slice(0, 3)} />
      </div>
    </section>
  );
}
