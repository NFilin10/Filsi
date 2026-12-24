import { ArrowDown, ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {Link as LocaleLink} from "@/i18n/navigation";
import {getLocale, getTranslations} from "next-intl/server";
import { Contact } from "@/components/contact";
import { contactPath, projectsPath } from "@/content/company";
import { serviceOffers } from "@/content/seo";
import {getServices} from "@/sanity/lib/content";
import {absolutePage, seoValues, siteMetadata} from "@/sanity/lib/metadata";
import styles from "./services-page.module.css";

export async function generateMetadata() {
  const [locale, {copy, cover}, t] = await Promise.all([getLocale(), getServices(), getTranslations("navigation")]);
  return siteMetadata(locale, "/teenused", seoValues(locale, copy?.seo, {
    title: `${copy?.title ?? t("services")} | Filsi OÜ`,
    description: copy?.intro ?? "",
    image: cover,
  }));
}

export default async function ServicesPage() {
  const [locale, t, {copy, cover, main, other}] = await Promise.all([getLocale(), getTranslations(), getServices()]);
  const servicesUrl = absolutePage(locale, "/teenused");
  const homeUrl = absolutePage(locale, "/");
  const seo = seoValues(locale, copy?.seo, {title: copy?.title ?? t("navigation.services"), description: copy?.intro ?? ""});
  const catalogSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: servicesUrl,
    name: seo.title,
    description: seo.description,
    inLanguage: locale,
    isPartOf: {"@id": `${homeUrl}#website`},
    mainEntity: {
      "@type": "OfferCatalog",
      name: seo.title,
      itemListElement: serviceOffers([...main, ...other]),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogSchema).replace(/</g, "\\u003c") }} />
      <div className="site-width">
        <nav className={styles.breadcrumbs} aria-label={t("navigation.breadcrumbs")}>
          <ol>
            <li><LocaleLink href="/">{t("navigation.home")}</LocaleLink></li>
            <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{t("navigation.services")}</span></li>
          </ol>
        </nav>

        <section className={styles.hero} aria-labelledby="services-heading">
          <div className={styles.intro}>
            <h1 id="services-heading">{copy?.title ?? t("navigation.services")}</h1>
            <p>{copy?.intro}</p>
            <div className={styles.actions}>
              <LocaleLink className="button button-primary" href={contactPath}>{t("actions.requestQuote")} <ArrowUpRight size={18} aria-hidden="true" /></LocaleLink>
              <a className="text-link" href="#pohiteenused">{t("actions.viewServices")} <ArrowDown size={17} aria-hidden="true" /></a>
            </div>
          </div>
          <div className={styles.heroImage}>
            {cover && <Image src={cover.src} alt={cover.alt} fill preload sizes="(max-width: 899px) 90vw, (max-width: 1440px) 48vw, 680px" />}
          </div>
        </section>

        <section className={styles.catalog} id="pohiteenused" aria-labelledby="catalog-heading">
          <h2 id="catalog-heading">{copy?.mainHeading}</h2>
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
            <h2 id="additional-heading">{copy?.additionalHeading}</h2>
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
            <h2 id="workflow-heading">{copy?.workflowHeading}</h2>
            <LocaleLink className="text-link" href={projectsPath}>{t("actions.viewCompletedProjects")} <ArrowRight size={18} aria-hidden="true" /></LocaleLink>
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
