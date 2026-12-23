import { ArrowRight, ArrowUp, ArrowUpRight, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { mapLink } from "@/content/company";
import { projectPath, projectYears } from "@/content/projects";
import { homeUrl, projectsUrl, siteUrl } from "@/content/seo";
import { Contact } from "@/components/contact";
import { ProjectMap } from "./project-map";
import styles from "./projects-page.module.css";
import {getProjects, type MappedProject} from "@/sanity/lib/content";
import {seoValues, siteMetadata} from "@/sanity/lib/metadata";

const defaults = {
  title: "Tehtud elektritööd ja projektid | Filsi OÜ",
  description: "Filsi OÜ elektritööde näited Tallinnas ja Harjumaal. Vaadake objektide fotosid ning asukohti kaardil.",
};

export async function generateMetadata() {
  const {copy, projects} = await getProjects();
  return siteMetadata(projectsUrl, seoValues(copy?.seo, {...defaults, image: projects[0]?.cover}));
}

export default async function ProjectsPage() {
  const {copy, projects} = await getProjects();
  const markers = projects.filter((project): project is MappedProject => project.coordinates !== null);
  const seo = seoValues(copy?.seo, defaults);
  const projectsSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: projectsUrl,
    name: seo.title,
    description: seo.description,
    inLanguage: "et",
    isPartOf: {"@id": `${homeUrl}#website`},
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: new URL(projectPath(project.slug), siteUrl).href,
        name: project.name,
      })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectsSchema).replace(/</g, "\\u003c") }} />
      <div className={`site-width ${styles.page}`}>
        <nav className={styles.breadcrumbs} aria-label="Asukoht veebilehel">
          <ol>
            <li><Link href="/">Avaleht</Link></li>
            <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">Projektid</span></li>
          </ol>
        </nav>

        <div className={styles.intro}>
          <h1>{copy?.title ?? "Tehtud projektid"}</h1>
          <p>{copy?.intro}</p>
        </div>

        <section className={styles.catalog} id="objektid" aria-labelledby="catalog-title">
          <h2 id="catalog-title">{copy?.catalogHeading ?? "Objektid"}</h2>
          <ul className={styles.cards} role="list">
            {projects.map((project) => (
              <li key={project.slug}>
                <article className={styles.card} id={`projekt-${project.slug}`} tabIndex={-1}>
                  <Link className={styles.cardLink} href={projectPath(project.slug)} aria-labelledby={`title-${project.slug}`}>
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
                      <div><dt>Aadress</dt><dd>{project.address}</dd></div>
                      <div><dt>Tööde lõpetamine</dt><dd>{projectYears(project)}</dd></div>
                    </dl>
                    {project.coordinates && <a className="text-link" href={mapLink(project.coordinates.join(", "))} aria-label={`Ava asukoht kaardil: ${project.name}`}>
                      Ava asukoht kaardil <ArrowUpRight size={16} aria-hidden="true" />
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
              <h2 id="map-title">{copy?.mapHeading ?? "Projektid kaardil"}</h2>
              <p>{copy?.mapIntro}</p>
            </div>
            <a className="text-link" href="#objektid">Tagasi objektide juurde <ArrowUp size={16} aria-hidden="true" /></a>
          </div>
          <ProjectMap projects={markers} />
        </section>}
      </div>
      <Contact />
    </>
  );
}
