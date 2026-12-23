import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Contact } from "@/components/contact";
import { company, mapLink, projectsPath } from "@/content/company";
import { projectPath } from "@/content/projects";
import { homeUrl, projectsUrl, siteUrl } from "@/content/seo";
import catalogStyles from "../projects-page.module.css";
import styles from "./project-detail.module.css";
import {getProjects} from "@/sanity/lib/content";
import {seoValues, siteMetadata} from "@/sanity/lib/metadata";

type ProjectPageProps = { params: Promise<{ slug: string }> };

const monthFormat = new Intl.DateTimeFormat("et-EE", {
  year: "numeric",
  month: "long",
  timeZone: "UTC",
});

async function findProject(slug: string) {
  const {projects} = await getProjects();
  const project = projects.find((entry) => entry.slug === slug);
  if (project) return {project, others: projects.filter((entry) => entry.id !== project.id).slice(0, 3)};

  const legacy = projects.find((entry) => entry.sourceKey === projectPath(slug));
  if (legacy) permanentRedirect(projectPath(legacy.slug));
  notFound();
}

export async function generateMetadata({params}: ProjectPageProps) {
  const {project} = await findProject((await params).slug);
  return siteMetadata(new URL(projectPath(project.slug), siteUrl).href, seoValues(project.seo, {
    title: `${project.name} | ${company.name}`,
    description: project.description,
    image: project.cover,
  }));
}

export default async function ProjectPage({params}: ProjectPageProps) {
  const {project, others} = await findProject((await params).slug);
  const url = new URL(projectPath(project.slug), siteUrl).href;
  const coordinates = project.coordinates;
  const breadcrumbs = [
    { name: "Avaleht", item: homeUrl },
    { name: "Projektid", item: projectsUrl },
    { name: project.name, item: url },
  ];
  const projectSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url,
    name: project.name,
    description: project.description,
    inLanguage: "et",
    isPartOf: { "@id": `${homeUrl}#website` },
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
        <nav className={catalogStyles.breadcrumbs} aria-label="Asukoht veebilehel">
          <ol role="list">
            <li><Link href="/">Avaleht</Link></li>
            <li><ChevronRight size={14} aria-hidden="true" /><Link href={projectsPath}>Projektid</Link></li>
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
          <dl className={styles.facts} aria-label="Projekti andmed">
            <div className={styles.location}>
              <dt>Aadress</dt>
              <dd>
                {coordinates ? <a
                  href={mapLink(coordinates.join(", "))}
                  aria-label={`Ava asukoht kaardil: ${project.address}`}
                >
                  {project.address}<ArrowUpRight size={16} aria-hidden="true" />
                </a> : project.address}
              </dd>
            </div>
            <div>
              <dt>Filsi tööde lõpetamine</dt>
              <dd>
                {project.completed.map((month) => (
                  <time key={month} dateTime={month}>{monthFormat.format(new Date(`${month}-01T00:00:00Z`))}</time>
                ))}
              </dd>
            </div>
            <div>
              <dt>Tööde liik</dt>
              <dd>{project.workType}</dd>
            </div>
          </dl>
          {project.gallery.length > 0 && (
            <section className={styles.gallery} aria-labelledby="gallery-title">
              <h2 id="gallery-title">Fotod objektilt</h2>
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
            <h2 id="more-projects-title">Veel projekte</h2>
            <Link className="text-link" href={projectsPath}>
              Vaata kõiki projekte <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ul className={styles.moreGrid} role="list">
            {others.map((other) => (
              <li key={other.slug} className={catalogStyles.card}>
                <Link
                  className={catalogStyles.cardLink}
                  href={projectPath(other.slug)}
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
