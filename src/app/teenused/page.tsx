import { ArrowDown, ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Contact } from "@/components/contact";
import { company, projectsPath } from "@/content/company";
import { homeUrl, servicesUrl, siteUrl } from "@/content/seo";
import { mainServices, otherServices } from "@/content/services";
import styles from "./services-page.module.css";

const title = "Elektritööd ja elektritaristu ehitus | Filsi OÜ";
const description = "Filsi OÜ ehitab välisvõrke, raudtee kontaktvõrke ja alajaamu. Teeme ka elektripaigaldiste projekteerimis-, paigaldus- ja hooldustöid ning kaevetöid.";
const cover = {
  url: "/media/about-electrical-site.webp",
  alt: "Elektritööde spetsialist välialajaama juures",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: servicesUrl },
  openGraph: {
    title,
    description,
    url: servicesUrl,
    locale: "et_EE",
    siteName: company.name,
    type: "website",
    images: [cover],
  },
  twitter: { card: "summary_large_image", title, description, images: [cover.url] },
};

const catalogSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  url: servicesUrl,
  name: title,
  description,
  inLanguage: "et",
  isPartOf: { "@id": `${homeUrl}#website` },
  mainEntity: {
    "@type": "OfferCatalog",
    name: "Filsi elektri- ja ehitustööd",
    itemListElement: [...mainServices, ...otherServices].map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.title,
        description: service.description,
        ...("href" in service && typeof service.href === "string" ? { url: new URL(service.href, siteUrl).href } : {}),
        provider: { "@id": `${homeUrl}#filsi` },
      },
    })),
  },
};

const stages = [
  { title: "Lähteülesanne", description: "Vaatame üle objekti, olemasolevad joonised ja tööde ulatuse." },
  { title: "Projekteerimine", description: "Vajadusel koostame elektripaigaldise joonised ja lepime kokku tööde järjekorra." },
  { title: "Ehitus ja paigaldus", description: "Teeme kokkulepitud pinnase- ja ehitustööd ning paigaldame kaablid ja seadmed." },
  { title: "Kontroll ja üleandmine", description: "Kontrollime tehtud töid ja anname üle kokkulepitud dokumentatsiooni." },
];

export default function ServicesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogSchema).replace(/</g, "\\u003c") }} />
      <div className="site-width">
        <nav className={styles.breadcrumbs} aria-label="Asukoht veebilehel">
          <ol>
            <li><Link href="/">Avaleht</Link></li>
            <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">Teenused</span></li>
          </ol>
        </nav>

        <section className={styles.hero} aria-labelledby="services-heading">
          <div className={styles.intro}>
            <h1 id="services-heading">Elektritaristu ehitus ja hooldus</h1>
            <p>Ehitame välisvõrke, raudtee kontaktvõrke ja alajaamu. Vajadusel saame projekteerimise, kaevetööd ja paigalduse teha ühe tööna.</p>
            <div className={styles.actions}>
              <a className="button button-primary" href="#kontakt">Küsi pakkumist <ArrowUpRight size={18} aria-hidden="true" /></a>
              <a className="text-link" href="#pohiteenused">Vaata teenuseid <ArrowDown size={17} aria-hidden="true" /></a>
            </div>
          </div>
          <div className={styles.heroImage}>
            <Image src={cover.url} alt={cover.alt} fill preload sizes="(max-width: 899px) 90vw, (max-width: 1440px) 48vw, 680px" />
          </div>
        </section>

        <section className={styles.catalog} id="pohiteenused" aria-labelledby="catalog-heading">
          <h2 id="catalog-heading">Põhiteenused</h2>
          <ul className={styles.cards} role="list">
            {mainServices.map(({ title, href, image, alt, description }) => (
              <li key={href}>
                <Link className={styles.card} href={href} aria-label={title}>
                  <Image src={image} alt={alt} fill sizes="(max-width: 899px) 90vw, (max-width: 1440px) 50vw, 710px" />
                  <div className={styles.cardCopy}>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <span className={styles.cardArrow}><ArrowRight size={20} aria-hidden="true" /></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.additional} aria-labelledby="additional-heading">
          <div>
            <h2 id="additional-heading">Muud elektri- ja ehitustööd</h2>
            <p>Neid töid saab tellida eraldi või koos elektritaristu ehitusega.</p>
          </div>
          <dl>
            {otherServices.map(({ title, description, href }) => (
              <div key={title}>
                <dt>{href ? (
                  <Link href={href} className="inline-flex items-center gap-2 text-blue hover:underline">
                    {title} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                ) : title}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className={styles.workflow} aria-labelledby="workflow-heading">
        <div className="site-width">
          <div className={styles.workflowHeader}>
            <h2 id="workflow-heading">Kuidas töö käib?</h2>
            <Link className="text-link" href={projectsPath}>Vaata tehtud projekte <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
          <ol className={styles.stages} role="list">
            {stages.map(({ title, description }, index) => (
              <li key={title}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Contact />
    </>
  );
}
