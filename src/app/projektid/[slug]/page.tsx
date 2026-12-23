import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contact } from "@/components/contact";
import { company, mapLink, projectsPath } from "@/content/company";
import { projectImagePath, projectPath, projects } from "@/content/projects";
import { homeUrl, projectsUrl, siteUrl } from "@/content/seo";
import catalogStyles from "../projects-page.module.css";
import styles from "./project-detail.module.css";

type ProjectPageProps = { params: Promise<{ slug: string }> };

const monthFormat = new Intl.DateTimeFormat("et-EE", {
  year: "numeric",
  month: "long",
  timeZone: "UTC",
});

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

async function getProject(params: ProjectPageProps["params"]) {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) notFound();

  return project;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = await getProject(params);
  const title = `${project.name} | ${company.name}`;
  const description = project.description;
  const url = new URL(projectPath(project.slug), siteUrl).href;
  const image = projectImagePath(project.slug);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      locale: "et_EE",
      siteName: company.name,
      type: "website",
      images: [{ url: image, alt: project.alt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = await getProject(params);
  const image = projectImagePath(project.slug);
  const url = new URL(projectPath(project.slug), siteUrl).href;
  const otherProjects = projects.filter(({ slug }) => slug !== project.slug).slice(0, 3);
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
    image: new URL(image, siteUrl).href,
    mainEntity: {
      "@type": "Place",
      name: project.name,
      address: project.address,
      geo: {
        "@type": "GeoCoordinates",
        latitude: project.coordinates[0],
        longitude: project.coordinates[1],
      },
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
          <div className={styles.photo}>
            <Image src={image} alt={project.alt} fill sizes="(max-width: 1422px) 90vw, 1280px" preload />
          </div>
          <dl className={styles.facts} aria-label="Projekti andmed">
            <div className={styles.location}>
              <dt>Aadress</dt>
              <dd>
                <a
                  href={mapLink(project.coordinates.join(", "))}
                  aria-label={`Ava asukoht kaardil: ${project.address}`}
                >
                  {project.address}<ArrowUpRight size={16} aria-hidden="true" />
                </a>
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
              <dd>Elektritööd</dd>
            </div>
          </dl>
        </article>

        <section className={styles.more} aria-labelledby="more-projects-title">
          <div className={styles.moreHeading}>
            <h2 id="more-projects-title">Veel projekte</h2>
            <Link className="text-link" href={projectsPath}>
              Vaata kõiki projekte <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ul className={styles.moreGrid} role="list">
            {otherProjects.map((other) => (
              <li key={other.slug} className={catalogStyles.card}>
                <Link
                  className={catalogStyles.cardLink}
                  href={projectPath(other.slug)}
                  aria-labelledby={`related-${other.slug}`}
                >
                  <div className={catalogStyles.cardPhoto}>
                    <Image
                      src={projectImagePath(other.slug)}
                      alt={other.alt}
                      fill
                      sizes="(max-width: 539px) 90vw, (max-width: 767px) 45vw, (max-width: 1422px) 30vw, 410px"
                    />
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
