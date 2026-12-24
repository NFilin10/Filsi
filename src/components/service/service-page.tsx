import Image from "next/image";
import {Link} from "@/i18n/navigation";
import {getTranslations} from "next-intl/server";
import {ArrowDown, ArrowUpRight, ChevronRight} from "lucide-react";
import {company, contactPath, servicesPath} from "@/content/company";
import {homeUrl, siteUrl} from "@/content/seo";
import {Contact} from "../contact";
import {RichText} from "../rich-text";
import {ServiceStory, type ServiceScene} from "./service-story";
import type {WebsiteService} from "@/sanity/lib/content";
import styles from "./service.module.css";

export async function ServicePage({service, scene}: {service: WebsiteService; scene?: ServiceScene}) {
  const {title, copy} = service;
  const t = await getTranslations();
  const works = copy.workItems ?? [];
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: title,
    description: copy.intro,
    url: new URL(service.href, siteUrl).href,
    serviceType: works.flatMap((work) => work.heading ? [work.heading] : []),
    provider: {"@type": "Electrician", "@id": `${homeUrl}#filsi`, name: company.name, url: homeUrl},
  };
  const story = (
    <>
      <section className={styles.intro}>
        <nav aria-label={t("navigation.breadcrumbs")}>
          <Link href="/">{t("navigation.home")}</Link><ChevronRight size={14} aria-hidden="true" />
          <Link href={servicesPath}>{t("navigation.services")}</Link>
        </nav>
        <div>
          <h1>{title}</h1>
          <p>{copy.intro}</p>
          <div className={styles.actions}>
            <Link className="button button-primary" href={contactPath}>{t("actions.requestQuote")} <ArrowUpRight size={18} aria-hidden="true" /></Link>
            {works.length > 0 && <a className="text-link" href="#tood"><ArrowDown size={17} aria-hidden="true" /> {t("actions.viewWork")}</a>}
          </div>
        </div>
      </section>
      {works.length > 0 && (
        <section id="tood" tabIndex={-1} className={styles.works}>
          <h2>{t("actions.viewWork")}</h2>
          {works.map((work) => (
            <div key={work._key}>
              <h3>{work.heading}</h3>
              <p>{work.text}</p>
            </div>
          ))}
        </section>
      )}
      {copy.expertise && (
        <section>
          <h2>{copy.expertise.title}</h2>
          <RichText value={copy.expertise.body} />
        </section>
      )}
    </>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema).replace(/</g, "\\u003c")}} />
      {scene ? <ServiceStory scene={scene}>{story}</ServiceStory> : (
        <div className={`site-width ${styles.content} ${styles.plain}`}>
          {service.photo && (
            <div className={styles.plainPhoto}>
              <Image src={service.photo.src} alt={service.photo.alt} fill sizes="(max-width: 899px) 90vw, 780px" />
            </div>
          )}
          {story}
        </div>
      )}
      <Contact requestQuote description={copy.inquiryText} />
    </>
  );
}
