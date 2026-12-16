import { ArrowRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Contact } from "../../components/contact";
import { company } from "../../content/company";
import { aboutUrl, homeUrl } from "../../content/seo";
import styles from "./about-page.module.css";

const title = "Ettevõttest | Filsi OÜ, elektriehitus alates 1997. aastast";
const description = "Filsi OÜ on 1997. aastal Tallinnas asutatud elektriehitusettevõte. Projekteerime, ehitame ja hooldame elektripaigaldisi Eestis ja välismaal.";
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
                Projekteerime, ehitame ja hooldame elektripaigaldisi. Meie töö ulatub hoonete elektrisüsteemidest raudtee kontaktliinideni.
              </p>
              <div className={styles.heroActions}>
                <a className="button button-primary" href="#kontakt">Võta ühendust <ArrowRight size={17} aria-hidden="true" /></a>
              </div>
            </div>
            <div className={styles.heroPhoto}>
              <Image src="/media/about-electrical-site.webp" alt={aboutImageAlt} fill sizes="(max-width: 879px) 90vw, (max-width: 1440px) 51vw, 710px" preload />
            </div>
          </div>
        </div>
      </section>

      <div className={styles.companySection}>
        <div className={`site-width section-space ${styles.companyLayout}`}>
          <div className={styles.companyStory}>
            <section aria-labelledby="about-company-title">
              <h2 id="about-company-title">Filsi lugu</h2>
              <p>
                Filsi alustas 1997. aastal Tallinnas. Oleme teinud elektritöid tehastes, sadamates ja raudteel.
                Suurem osa meie töödest on Eestis, kuid töötame ka välismaal.
              </p>
              <p>
                Ehitame välisvõrke, alajaamu ja raudtee kontaktliine. Hoonetes paigaldame juhtmestikku ja valgusteid.
                Kui tööks on vaja kaevata kaablikraav, saame selle teha oma tehnikaga.
              </p>
            </section>
            <section aria-labelledby="about-purpose-title">
              <h2 id="about-purpose-title">Ohutu ja hooldatav elektripaigaldis</h2>
              <p>
                Meie eesmärk on, et elektripaigaldist oleks ohutu kasutada ja hiljem lihtne hooldada. Juba projekti juures tuleb läbi mõelda, kust kaablid jooksevad ja kuidas seadmetele hoolduseks ligi pääseb.
              </p>
              <p>
                Kui paigaldis on juba kasutuses, saame jälgida selle seisukorda, teha hooldust ja kõrvaldada rikkeid.
              </p>
            </section>
          </div>
          <aside className={styles.companyFacts} aria-labelledby="about-facts-title">
            <h2 id="about-facts-title">Filsi lühidalt</h2>
            <dl className={styles.companyDetails}>
              <div><dt>Ärinimi</dt><dd>Osaühing Filsi</dd></div>
              <div><dt>Registrikood</dt><dd>{company.registryCode}</dd></div>
              <div><dt>Aadress</dt><dd>{company.street}, {company.postcode} {company.city}</dd></div>
            </dl>
          </aside>
        </div>
      </div>
      <Contact />
    </>
  );
}
