import { ArrowRight, ArrowUp, ArrowUpRight, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {Link as LocaleLink} from "@/i18n/navigation";
import {getLocale, getTranslations} from "next-intl/server";
import { mapLink } from "@/content/company";
import { projectPath, projectYears } from "@/content/projects";
import { siteUrl } from "@/content/seo";
import { Contact } from "@/components/contact";
import { ProjectMap } from "./project-map";
import styles from "./projects-page.module.css";
import {getProjects, type MappedProject} from "@/sanity/lib/content";
import {absolutePage, seoValues, siteMetadata} from "@/sanity/lib/metadata";

export async function generateMetadata() {
  const [locale, {copy, projects}, t] = await Promise.all([getLocale(), getProjects(), getTranslations("navigation")]);
  return siteMetadata(locale, "/projektid", seoValues(locale, copy?.seo, {
    title: `${copy?.title ?? t("projects")} | Filsi OÜ`,
    description: copy?.intro ?? "",
    image: projects[0]?.cover,
  }));
}

export default async function ProjectsPage() {
  const [locale, t, {copy, projects}] = await Promise.all([getLocale(), getTranslations(), getProjects()]);
  const projectsUrl = absolutePage(locale, "/projektid");
  const homeUrl = absolutePage(locale, "/");
  const markers = projects.filter((project): project is MappedProject => project.coordinates !== null);
  const seo = seoValues(locale, copy?.seo, {title: copy?.title ?? t("navigation.projects"), description: copy?.intro ?? ""});
  const projectsSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: projectsUrl,
    name: seo.title,
    description: seo.description,
    inLanguage: locale,
    isPartOf: {"@id": `${homeUrl}#website`},
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: new URL(projectPath(project.slug, locale), siteUrl).href,
        name: project.name,
      })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectsSchema).replace(/</g, "\\u003c") }} />
      <div className={`site-width ${styles.page}`}>
        <nav className={styles.breadcrumbs} aria-label={t("navigation.breadcrumbs")}>
          <ol>
            <li><LocaleLink href="/">{t("navigation.home")}</LocaleLink></li>
            <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{t("navigation.projects")}</span></li>
          </ol>
        </nav>

        <div className={styles.intro}>
          <h1>{copy?.title ?? t("navigation.projects")}</h1>
          <p>{copy?.intro}</p>
        </div>

        <section className={styles.catalog} id="objektid" aria-labelledby="catalog-title">
          <h2 id="catalog-title">{copy?.catalogHeading}</h2>
          <ul className={styles.cards} role="list">
            {projects.map((project) => (
              <li key={project.slug}>
                <article className={styles.card} id={`projekt-${project.slug}`} tabIndex={-1}>
                  <Link className={styles.cardLink} href={projectPath(project.slug, locale)} aria-labelledby={`title-${project.slug}`}>
                    <div className={styles.cardPhoto}>
                      {project.cover && <Image src={project.cover.src} alt={project.cover.alt}
                        fill
                        sizes="(max-width: 639px) 90vw, (max-width: 999px) 45vw, (max-width: 1440px) 30vw, 410px"
                      />}
                    </div>
                    <div className={styles.cardHeading}>
                      <p className={styles.category}>{project.category}</p>
                      <h3 id={`title-${project.slug}`}>{project.name}<ArrowRight size={18} aria-hidden="true" /></h3>
                    </div>
                  </Link>
                  <div className={styles.cardBody}>
                    <dl className={styles.cardDetails}>
                      <div><dt>{t("projects.address")}</dt><dd>{project.address}</dd></div>
                      <div><dt>{t("projects.completion")}</dt><dd>{projectYears(project)}</dd></div>
                    </dl>
                    {project.coordinates && <a className="text-link" href={mapLink(project.coordinates.join(", "))} aria-label={t("map.openProjectLocation", {projectName: project.name})}>
                      {t("map.openLocation")} <ArrowUpRight size={16} aria-hidden="true" />
                    </a>}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        {markers.length > 0 && <section className={styles.mapSection} aria-labelledby="map-title">
          <div className={styles.mapHeading}>
            <div>
              <h2 id="map-title">{copy?.mapHeading ?? t("map.label")}</h2>
              <p>{copy?.mapIntro}</p>
            </div>
            <a className="text-link" href="#objektid">{t("map.backToProjects")} <ArrowUp size={16} aria-hidden="true" /></a>
          </div>
          <ProjectMap projects={markers} />
        </section>}
      </div>
      <Contact />
    </>
  );
}
