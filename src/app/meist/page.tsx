import { ArrowDown, ArrowRight, Building2, Cable, ChevronRight, TrainFront } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Contact } from "../../components/contact";
import { company } from "../../content/company";
import { projects } from "../../content/projects";
import { aboutUrl, homeUrl } from "../../content/seo";
import styles from "./about-page.module.css";

const title = "Ettevõttest | Filsi OÜ, elektriehitus alates 1997. aastast";
const description = "Filsi OÜ on 1997. aastal asutatud elektriehitusettevõte Tallinnas. Ehitame elektrivõrke, alajaamu ja raudtee kontaktliine ning teeme elektritöid hoonetes.";
const aboutImageAlt = "Illustratsioon elektritöötajast välialajaama juures";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: aboutUrl },
  openGraph: {
    title,
    description,
    url: aboutUrl,
    locale: "et_EE",
    siteName: company.name,
    type: "website",
    images: [{ url: "/media/about-social.jpg", width: 1200, height: 630, alt: aboutImageAlt }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/media/about-social.jpg"] },
};

const breadcrumbs = [
  { name: "Avaleht", item: homeUrl },
  { name: "Ettevõttest", item: aboutUrl },
];

const aboutSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${aboutUrl}#webpage`,
      url: aboutUrl,
      name: title,
      description,
      inLanguage: "et",
      isPartOf: { "@id": `${homeUrl}#website` },
      mainEntity: {
        "@id": `${homeUrl}#filsi`,
        "@type": "Electrician",
        name: company.name,
        url: homeUrl,
        identifier: company.registryCode,
      },
      breadcrumb: { "@id": `${aboutUrl}#breadcrumbs` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${aboutUrl}#breadcrumbs`,
      itemListElement: breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        ...crumb,
      })),
    },
  ],
};

const capabilities = [
  {
    name: "Välisvõrgud ja alajaamad",
    text: "Paigaldame õhu- ja maakaableid, maste ja poste. Alajaamades ühendame, seadistame ja katsetame seadmeid.",
    icon: Cable,
  },
  {
    name: "Raudtee kontaktvõrk",
    text: "Ehitame kontaktliine ning remondime ja hooldame olemasolevat kontaktvõrku.",
    icon: TrainFront,
  },
  {
    name: "Hoonete elektripaigaldised",
    text: "Paigaldame juhtmestikku ja valgusteid, hooldame elektripaigaldisi ning kõrvaldame rikkeid.",
    icon: Building2,
  },
];

const selectedProjects = projects.filter(({ image }) => image === "kakumae-sadam" || image === "favor");

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema).replace(/</g, "\\u003c") }}
      />
      <section className={styles.hero} aria-labelledby="about-page-title">
        <div className="site-width">
          <nav className={styles.breadcrumbs} aria-label="Asukoht veebilehel">
            <ol role="list">
              <li><Link href="/">{breadcrumbs[0].name}</Link></li>
              <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{breadcrumbs[1].name}</span></li>
            </ol>
          </nav>
          <div className={styles.heroLayout}>
            <div className={styles.heroCopy}>
              <h1 id="about-page-title">Elektriehitus <span>aastast {company.founded}</span></h1>
              <p>
                Filsi OÜ on Tallinnas tegutsev elektriehitusettevõte. Rajame elektrivõrke ja alajaamu, ehitame raudtee kontaktliine ning teeme elektritöid hoonetes.
              </p>
              <div className={styles.heroActions}>
                <a className="button button-primary" href="#kontakt">Võta ühendust <ArrowRight size={17} aria-hidden="true" /></a>
                <a className="button button-secondary" href="#tehtud-tood">Vaata tehtud töid <ArrowDown size={17} aria-hidden="true" /></a>
              </div>
            </div>
            <div className={styles.heroPhoto}>
              <Image src="/media/about-electrical-site.webp" alt={aboutImageAlt} fill sizes="(max-width: 879px) 90vw, (max-width: 1440px) 51vw, 710px" preload />
            </div>
          </div>
        </div>
      </section>

      <section className={styles.companySection} aria-labelledby="about-company-title">
        <div className={`site-width section-space ${styles.companyLayout}`}>
          <div className={styles.companyIntro}>
            <h2 id="about-company-title">Millega tegeleme</h2>
            <p>
              Enamik meie objekte asub Eestis, kuid töötame ka välismaal. Kui töö eeldab projekteerimist või kaevetöid, saame needki enda peale võtta. Kaablitrasse rajame oma ehitustehnikaga.
            </p>
            <dl className={styles.companyDetails} aria-label="Ettevõtte andmed">
              <div><dt>Ärinimi</dt><dd>Osaühing Filsi</dd></div>
              <div><dt>Registrikood</dt><dd>{company.registryCode}</dd></div>
              <div><dt>Aadress</dt><dd>{company.street}, {company.postcode} {company.city}</dd></div>
            </dl>
          </div>
          <div>
            <ul className={styles.capabilities} role="list">
              {capabilities.map(({ name, text, icon: Icon }) => (
                <li className={styles.capability} key={name}>
                  <span className={styles.capabilityIcon}><Icon size={23} strokeWidth={1.6} aria-hidden="true" /></span>
                  <div><h3>{name}</h3><p>{text}</p></div>
                </li>
              ))}
            </ul>
            <Link className="text-link mt-3" href="/#teenused">Vaata kõiki teenuseid <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className={`site-width section-space ${styles.workSection}`} id="tehtud-tood" tabIndex={-1} aria-labelledby="about-work-title">
        <div className={styles.workHeading}>
          <h2 id="about-work-title">Mõned tehtud tööd</h2>
          <Link className="text-link" href="/#projektid">Projektid avalehel <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <ul className={styles.workGrid} role="list">
          {selectedProjects.map((project) => (
            <li className={styles.workCard} key={project.image}>
              <div className={styles.workPhoto}>
                <Image src={`/media/projects/${project.image}.webp`} alt={project.alt} fill sizes="(max-width: 639px) 90vw, (max-width: 1440px) 44vw, 630px" />
              </div>
              <div className={styles.workCaption}>
                <div><h3>{project.name}</h3><p>{project.address}</p></div>
                <time dateTime={project.dates}><span className="sr-only">Tööde lõpetamise aasta </span>{project.dates}</time>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <Contact />
    </>
  );
}
