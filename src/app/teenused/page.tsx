import { ArrowDown, ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Contact } from "@/components/contact";
import { projectsPath } from "@/content/company";
import { homeUrl, servicesUrl, serviceOffers } from "@/content/seo";
import {getServices} from "@/sanity/lib/content";
import {seoValues, siteMetadata} from "@/sanity/lib/metadata";
import styles from "./services-page.module.css";

const defaults = {
  title: "Elektritööd ja elektritaristu ehitus | Filsi OÜ",
  description: "Filsi OÜ ehitab välisvõrke, raudtee kontaktvõrke ja alajaamu. Teeme ka elektripaigaldiste projekteerimis-, paigaldus- ja hooldustöid ning kaevetöid.",
};

export async function generateMetadata() {
  const {copy, cover} = await getServices();
  return siteMetadata(servicesUrl, seoValues(copy?.seo, {...defaults, image: cover}));
}

export default async function ServicesPage() {
  const {copy, cover, main, other} = await getServices();
  const seo = seoValues(copy?.seo, defaults);
  const catalogSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: servicesUrl,
    name: seo.title,
    description: seo.description,
    inLanguage: "et",
    isPartOf: {"@id": `${homeUrl}#website`},
    mainEntity: {
      "@type": "OfferCatalog",
      name: "Filsi elektri- ja ehitustööd",
      itemListElement: serviceOffers([...main, ...other]),
    },
  };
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
            <h1 id="services-heading">{copy?.title ?? "Elektritaristu ehitus ja hooldus"}</h1>
            <p>{copy?.intro}</p>
            <div className={styles.actions}>
              <a className="button button-primary" href="#kontakt">Küsi pakkumist <ArrowUpRight size={18} aria-hidden="true" /></a>
              <a className="text-link" href="#pohiteenused">Vaata teenuseid <ArrowDown size={17} aria-hidden="true" /></a>
            </div>
          </div>
          <div className={styles.heroImage}>
            {cover && <Image src={cover.src} alt={cover.alt} fill preload sizes="(max-width: 899px) 90vw, (max-width: 1440px) 48vw, 680px" />}
          </div>
        </section>

        <section className={styles.catalog} id="pohiteenused" aria-labelledby="catalog-heading">
          <h2 id="catalog-heading">{copy?.mainHeading ?? "Põhiteenused"}</h2>
          <ul className={styles.cards} role="list">
            {main.map(({cardTitle, href, photo, summary}) => (
              <li key={href}>
                <Link className={styles.card} href={href} aria-label={cardTitle}>
                  {photo && <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 899px) 90vw, (max-width: 1440px) 50vw, 710px" />}
                  <div className={styles.cardCopy}>
                    <h3>{cardTitle}</h3>
                    <p>{summary}</p>
                    <span className={styles.cardArrow}><ArrowRight size={20} aria-hidden="true" /></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.additional} aria-labelledby="additional-heading">
          <div>
            <h2 id="additional-heading">{copy?.additionalHeading ?? "Muud elektri- ja ehitustööd"}</h2>
            <p>{copy?.additionalIntro}</p>
          </div>
          <dl>
            {other.map(({cardTitle, summary, href}) => (
              <div key={href}>
                <dt>
                  <Link href={href} className="inline-flex items-center gap-2 text-blue hover:underline">
                    {cardTitle} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </dt>
                <dd>{summary}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className={styles.workflow} aria-labelledby="workflow-heading">
        <div className="site-width">
          <div className={styles.workflowHeader}>
            <h2 id="workflow-heading">{copy?.workflowHeading ?? "Kuidas töö käib?"}</h2>
            <Link className="text-link" href={projectsPath}>Vaata tehtud projekte <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
          <ol className={styles.stages} role="list">
            {copy?.workflow?.map(({_key, heading, text}, index) => (
              <li key={_key}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <h3>{heading}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Contact />
    </>
  );
}
