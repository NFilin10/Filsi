import {ArrowDown, ArrowRight, ChevronRight} from "lucide-react";
import Image from "next/image";
import {Link} from "@/i18n/navigation";
import {getLocale, getTranslations} from "next-intl/server";
import {Contact} from "@/components/contact";
import {RichText} from "@/components/rich-text";
import Timeline, {type TimelineItem} from "@/components/ui/timeline";
import {company} from "@/content/company";
import {homeUrl} from "@/content/seo";
import {getAbout} from "@/sanity/lib/content";
import {editorialPhoto} from "@/sanity/lib/image";
import {absolutePage, seoValues, siteMetadata} from "@/sanity/lib/metadata";
import styles from "./about-page.module.css";

export async function generateMetadata() {
  const [locale, page] = await Promise.all([getLocale(), getAbout()]);
  return siteMetadata(locale, "/meist", seoValues(locale, page?.copy?.seo, {
    title: `${page?.copy?.title ?? "Filsi"} | Filsi OÜ`,
    description: page?.copy?.intro ?? "",
  }));
}

export default async function AboutPage() {
  const [locale, t, page] = await Promise.all([getLocale(), getTranslations(), getAbout()]);
  const aboutUrl = absolutePage(locale, "/meist");
  const localHome = absolutePage(locale, "/");
  const copy = page?.copy;
  const seo = seoValues(locale, copy?.seo, {title: copy?.title ?? "Filsi", description: copy?.intro ?? ""});
  const title = copy?.title ?? t("navigation.about");
  const [heading, period] = title.split(/ (?=(?:aastast|since) )/, 2);
  const cover = editorialPhoto(page?.heroImage, locale);
  const timelineImage = editorialPhoto(page?.timelineImage, locale, 1000);
  const chapters = (copy?.timeline ?? []).map((chapter): TimelineItem => ({
    id: chapter.anchor?.replace(/^ajalugu-/, "") || chapter._key,
    anchorAliases: (chapter.anchorAliases ?? []).map((alias) => alias.replace(/^ajalugu-/, "")),
    title: chapter.heading ?? "",
    content: <RichText value={chapter.body} />,
  }));
  const [first, ...others] = chapters;
  const breadcrumbs = [
    {name: t("navigation.home"), item: localHome},
    {name: t("navigation.about"), item: aboutUrl},
  ];
  const schema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: aboutUrl,
    name: seo.title,
    description: seo.description,
    inLanguage: locale,
    isPartOf: {"@id": `${localHome}#website`},
    mainEntity: {"@id": `${homeUrl}#filsi`, "@type": "Electrician", name: company.name},
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((crumb, index) => ({"@type": "ListItem", position: index + 1, ...crumb})),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema).replace(/</g, "\\u003c")}} />
      <section className={styles.hero} aria-labelledby="about-page-title">
        <div className="site-width">
          <nav className={styles.breadcrumbs} aria-label={t("navigation.breadcrumbs")}>
            <ol role="list">
              <li><Link href="/">{t("navigation.home")}</Link></li>
              <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{t("navigation.about")}</span></li>
            </ol>
          </nav>
          <div className={styles.heroLayout}>
            <div className={styles.heroCopy}>
              <h1 id="about-page-title">{heading}{period && <> <span>{period}</span></>}</h1>
              <p>{copy?.intro}</p>
              <div className={styles.heroActions}>
                <a className="button button-primary" href="#kontakt">{t("actions.getInTouch")} <ArrowRight size={17} aria-hidden="true" /></a>
                {first && <a className="button button-secondary" href="#ajalugu">{t("actions.viewHistory")} <ArrowDown size={17} aria-hidden="true" /></a>}
              </div>
            </div>
            {cover && (
              <div className={styles.heroPhoto}>
                <Image src={cover.src} alt={cover.alt} fill sizes="(max-width: 879px) 90vw, (max-width: 1440px) 51vw, 710px" preload />
              </div>
            )}
          </div>
        </div>
      </section>
      {first && (
        <Timeline
          id="ajalugu"
          title={copy?.timelineHeading ?? t("timeline.chapterNavigation")}
          items={[first, ...others]}
          imageUrl={timelineImage?.src ?? "/media/timeline-power-lines.webp"}
          imageAlt={timelineImage?.alt ?? ""}
        />
      )}
      <div className={styles.companySection}>
        <div className={`site-width section-space ${styles.companyLayout}`}>
          <div className={styles.companyStory}>
            {copy?.approach && (
              <section aria-labelledby="about-work-title">
                <h2 id="about-work-title">{copy.approach.heading}</h2>
                <RichText value={copy.approach.body} />
              </section>
            )}
            {copy?.purpose && (
              <section aria-labelledby="about-purpose-title">
                <h2 id="about-purpose-title">{copy.purpose.heading}</h2>
                <RichText value={copy.purpose.body} />
              </section>
            )}
          </div>
          {copy?.companyFacts && (
            <aside className={styles.companyFacts} aria-labelledby="about-facts-title">
              <h2 id="about-facts-title">{copy.companyFacts.heading}</h2>
              <dl className={styles.companyDetails}>
                {copy.companyFacts.items?.map(({_key, label, value}) => (
                  <div key={_key}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              {copy.companyFacts.registryLink && (
                <a className="text-link mt-2" href={copy.companyFacts.registryLink}>{t("actions.viewBusinessRegister")} <ArrowRight size={17} aria-hidden="true" /></a>
              )}
            </aside>
          )}
        </div>
      </div>
      {!!page?.equipment?.length && (
        <section className={styles.equipmentSection} id="tehnika" tabIndex={-1} aria-labelledby="equipment-title">
          <div className="site-width section-space">
            <h2 id="equipment-title">{copy?.equipmentHeading}</h2>
            <p className="section-description mt-4">{copy?.equipmentIntro}</p>
            <ul className={styles.equipmentGrid} role="list">
              {page.equipment.map((machine) => {
                const photo = editorialPhoto(machine.image, locale, 900);
                return (
                  <li key={machine._key}>
                    <figure>
                      {photo && (
                        <div className={styles.equipmentPhoto}>
                          <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 599px) 90vw, (max-width: 899px) 30vw, 410px" />
                        </div>
                      )}
                      <figcaption className={styles.equipmentCaption}>
                        <p className={styles.equipmentModel}>{machine.model}</p>
                        <h3>{machine.copy?.title}</h3>
                        <p>{machine.copy?.description}</p>
                      </figcaption>
                    </figure>
                  </li>
                );
              })}
            </ul>
            {copy?.equipmentCredit && <p className={styles.equipmentCredit}>{copy.equipmentCredit}</p>}
          </div>
        </section>
      )}
      <Contact />
    </>
  );
}
