import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { projectsPath } from "../content/company";
import type {WebsiteProject} from "@/sanity/lib/content";
import { ProjectShowcase } from "./project-showcase";

export function Projects({items, copy}: {
  items: WebsiteProject[];
  copy?: {heading?: string; text?: string; eyebrow?: string; buttonText?: string};
}) {
  if (!items.length) return null;

  return (
    <section className="project-section" id="projektid" tabIndex={-1} aria-labelledby="projects-title">
      <div className="site-width section-space">
        <ProjectShowcase key={items.map((item) => item.id).join(",")} items={items} copy={copy} />
        <Link className="button button-secondary mt-6" href={projectsPath}>
          {copy?.buttonText ?? "Vaata kõiki projekte"} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
