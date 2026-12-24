import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {Link as LocaleLink} from "@/i18n/navigation";
import {getLocale, getTranslations} from "next-intl/server";
import { notFound, permanentRedirect } from "next/navigation";
import { Contact } from "@/components/contact";
import { company, mapLink, projectsPath } from "@/content/company";
import { projectPath } from "@/content/projects";
import { homeUrl } from "@/content/seo";
import catalogStyles from "../projects-page.module.css";
import styles from "./project-detail.module.css";
import {getLocalizedRecords} from "@/sanity/lib/localized-routes";
import {getProjects} from "@/sanity/lib/content";
import {absolutePage, seoValues, siteMetadata} from "@/sanity/lib/metadata";

type ProjectPageProps = { params: Promise<{ slug: string }> };

async function findProject(slug: string) {
  const [locale, {projects}] = await Promise.all([getLocale(), getProjects()]);
  const project = projects.find((entry) => entry.slug === slug);
  if (project) return {project, others: projects.filter((entry) => entry.id !== project.id).slice(0, 3)};

  const legacy = projects.find((entry) => entry.aliases.includes(slug) || (locale === "et" && entry.sourceKey === projectPath(slug, locale)));
  if (legacy) permanentRedirect(projectPath(legacy.slug, locale));
  notFound();
}

export async function generateMetadata({params}: ProjectPageProps) {
  const [locale, {project}, records] = await Promise.all([
    getLocale(), params.then(({slug}) => findProject(slug)), getLocalizedRecords(),
  ]);
  return siteMetadata(locale, {pathname: "/projektid/[slug]", params: {slug: project.slug}}, seoValues(locale, project.seo, {
    title: `${project.name} | ${company.name}`,
    description: project.description,
    image: project.cover,
  }), records.find(({id}) => id === project.id)?.slugs);
}

export default async function ProjectPage({params}: ProjectPageProps) {
  const [locale, t, {project, others}] = await Promise.all([
    getLocale(), getTranslations(), params.then(({slug}) => findProject(slug)),
  ]);
  const monthFormat = new Intl.DateTimeFormat(locale, {year: "numeric", month: "long", timeZone: "UTC"});
  const url = absolutePage(locale, {pathname: "/projektid/[slug]", params: {slug: project.slug}});
  const projectsUrl = absolutePage(locale, "/projektid");
  const localHome = absolutePage(locale, "/");
  const coordinates = project.coordinates;
  const breadcrumbs = [
    {name: t("navigation.home"), item: localHome},
    {name: t("navigation.projects"), item: projectsUrl},
    { name: project.name, item: url },
  ];
  const projectSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url,
    name: project.name,
    description: project.description,
    inLanguage: locale,
    isPartOf: { "@id": `${localHome}#website` },
    publisher: { "@id": `${homeUrl}#filsi` },
    image: project.cover?.src,
    mainEntity: {
      "@type": "Place",
      name: project.name,
      address: project.address,
      geo: coordinates ? {
        "@type": "GeoCoordinates",
        latitude: coordinates[0],
        longitude: coordinates[1],
      } : undefined,
    },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        ...crumb,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectSchema).replace(/</g, "\\u003c") }}
      />
      <div className={`site-width ${catalogStyles.page}`}>
        <nav className={catalogStyles.breadcrumbs} aria-label={t("navigation.breadcrumbs")}>
          <ol role="list">
            <li><LocaleLink href="/">{t("navigation.home")}</LocaleLink></li>
            <li><ChevronRight size={14} aria-hidden="true" /><LocaleLink href={projectsPath}>{t("navigation.projects")}</LocaleLink></li>
            <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{project.name}</span></li>
          </ol>
        </nav>

        <article className={styles.project} aria-labelledby="project-title">
          <div className={styles.intro}>
            <p className="eyebrow">{project.category}</p>
            <h1 id="project-title">{project.name}</h1>
            <p className={styles.description}>{project.description}</p>
          </div>
          {project.cover && (
            <div className={styles.photo}>
              <Image src={project.cover.src} alt={project.cover.alt} fill sizes="(max-width: 1422px) 90vw, 1280px" preload />
            </div>
          )}
          <dl className={styles.facts} aria-label={t("projects.detailsLabel")}>
            <div className={styles.location}>
              <dt>{t("projects.address")}</dt>
              <dd>
                {coordinates ? <a
                  href={mapLink(coordinates.join(", "))}
                  aria-label={t("map.openAddress", {address: project.address})}
                >
                  {project.address}<ArrowUpRight size={16} aria-hidden="true" />
                </a> : project.address}
              </dd>
            </div>
            <div>
              <dt>{t("projects.filsiCompletion")}</dt>
              <dd>
                {project.completed.map((month) => (
                  <time key={month} dateTime={month}>{monthFormat.format(new Date(`${month}-01T00:00:00Z`))}</time>
                ))}
              </dd>
            </div>
            <div>
              <dt>{t("projects.workType")}</dt>
              <dd>{project.workType}</dd>
            </div>
          </dl>
          {project.gallery.length > 0 && (
            <section className={styles.gallery} aria-labelledby="gallery-title">
              <h2 id="gallery-title">{t("projects.gallery")}</h2>
              <ul>
                {project.gallery.map((photo) => (
                  <li key={photo.key}>
                    <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 700px) 90vw, 40vw" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <section className={styles.more} aria-labelledby="more-projects-title">
          <div className={styles.moreHeading}>
            <h2 id="more-projects-title">{t("projects.moreProjects")}</h2>
            <LocaleLink className="text-link" href={projectsPath}>
              {t("actions.viewAllProjects")} <ArrowRight size={16} aria-hidden="true" />
            </LocaleLink>
          </div>
          <ul className={styles.moreGrid} role="list">
            {others.map((other) => (
              <li key={other.slug} className={catalogStyles.card}>
                <Link
                  className={catalogStyles.cardLink}
                  href={projectPath(other.slug, locale)}
                  aria-labelledby={`related-${other.slug}`}
                >
                  <div className={catalogStyles.cardPhoto}>
                    {other.cover && <Image src={other.cover.src} alt={other.cover.alt}
                      fill
                      sizes="(max-width: 539px) 90vw, (max-width: 767px) 45vw, (max-width: 1422px) 30vw, 410px"
                    />}
                  </div>
                  <div className={`${catalogStyles.cardHeading} ${styles.relatedHeading}`}>
                    <p className={catalogStyles.category}>{other.category}</p>
                    <h3 id={`related-${other.slug}`}>{other.name}<ArrowRight size={18} aria-hidden="true" /></h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Contact />
    </>
  );
}
