import { ArrowRight } from "lucide-react";
import {Link} from "@/i18n/navigation";
import {getTranslations} from "next-intl/server";
import { projectsPath } from "../content/company";
import type {WebsiteProject} from "@/sanity/lib/content";
import { ProjectShowcase } from "./project-showcase";

export async function Projects({items, copy}: {
  items: WebsiteProject[];
  copy?: {heading?: string; text?: string; eyebrow?: string};
}) {
  if (!items.length) return null;
  const t = await getTranslations("actions");

  return (
    <section className="project-section" id="projektid" tabIndex={-1} aria-labelledby="projects-title">
      <div className="site-width section-space">
        <ProjectShowcase key={items.map((item) => item.id).join(",")} items={items} copy={copy} />
        <Link className="button button-secondary mt-6" href={projectsPath}>
          {t("viewAllProjects")} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
