import { ArrowRight, ArrowUp, ArrowUpRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { company, mapLink } from "@/content/company";
import { projectImagePath, projectPath, projects, projectYears } from "@/content/projects";
import { homeUrl, projectsUrl, siteUrl } from "@/content/seo";
import { Contact } from "@/components/contact";
import { ProjectMap } from "./project-map";
import styles from "./projects-page.module.css";

const title = "Tehtud elektritööd ja projektid | Filsi OÜ";
const description = "Filsi OÜ elektritööde näited Tallinnas ja Harjumaal. Vaadake Kakumäe sadama, Module Techi, Favori ja teiste objektide fotosid ning asukohti kaardil.";
const socialImage = projectImagePath(projects[0].slug);

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: projectsUrl },
  openGraph: {
    title,
    description,
    url: projectsUrl,
    locale: "et_EE",
    siteName: company.name,
    type: "website",
    images: [{ url: socialImage, alt: projects[0].alt }],
  },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

const projectsSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  url: projectsUrl,
  name: title,
  description,
  inLanguage: "et",
  isPartOf: { "@id": `${homeUrl}#website` },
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

export default function ProjectsPage() {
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
          <h1>Tehtud projektid</h1>
          <p>Valik objekte Tallinnas ja Harjumaal, kus Filsi on teinud elektritöid.</p>
        </div>

        <section className={styles.catalog} id="objektid" aria-labelledby="catalog-title">
          <h2 id="catalog-title">Objektid</h2>
          <ul className={styles.cards} role="list">
            {projects.map((project) => (
              <li key={project.slug}>
                <article className={styles.card} id={`projekt-${project.slug}`} tabIndex={-1}>
                  <Link className={styles.cardLink} href={projectPath(project.slug)} aria-labelledby={`title-${project.slug}`}>
                    <div className={styles.cardPhoto}>
                      <Image
                        src={projectImagePath(project.slug)}
                        alt={project.alt}
                        fill
                        sizes="(max-width: 639px) 90vw, (max-width: 999px) 45vw, (max-width: 1440px) 30vw, 410px"
                      />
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
                    <a className="text-link" href={mapLink(project.coordinates.join(", "))} aria-label={`Ava asukoht kaardil: ${project.name}`}>
                      Ava asukoht kaardil <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.mapSection} aria-labelledby="map-title">
          <div className={styles.mapHeading}>
            <div>
              <h2 id="map-title">Projektid kaardil</h2>
              <p>Valige kaardil märgis, et näha objekti fotot ja andmeid.</p>
            </div>
            <a className="text-link" href="#objektid">Tagasi objektide juurde <ArrowUp size={16} aria-hidden="true" /></a>
          </div>
          <ProjectMap projects={projects} />
        </section>
      </div>
      <Contact />
    </>
  );
}
