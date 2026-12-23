import { ArrowDown, ArrowRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Timeline, { type TimelineItem } from "@/components/ui/timeline";
import { Contact } from "../../components/contact";
import { company } from "../../content/company";
import { aboutUrl, homeUrl } from "../../content/seo";
import styles from "./about-page.module.css";

const title = "Ettevõttest | Filsi OÜ, elektriehitus alates 1997. aastast";
const description = "Filsi OÜ teeb elektritöid alates 1997. aastast. Loe Tallinna ettevõtte ajaloost, raudtee- ja tööstuskogemusest ning elektripaigaldiste projekteerimisest, ehitusest ja hooldusest.";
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

const chapters = [
  {
    id: "algus",
    title: "Filsi algus",
    anchorAliases: ["1992", "1997"],
    content: (
      <>
        <p>
          Äriregistris on Filsi asutamiskuupäevaks märgitud <time dateTime={company.foundedOn}>21. jaanuar 1992</time>. Osaühing kanti äriregistrisse <time dateTime={company.registeredOn}>18. novembril 1997</time> ja tegevusaruande järgi alustas Filsi samal aastal elektritöödega.{' '}
          <a href={company.registryUrl}>Äriregistri kanne</a>
        </p>
        <p>Tegutseme Tallinnast ja suurem osa meie töödest on Eestis, kuid oleme teinud töid ka välismaal.</p>
      </>
    ),
  },
  {
    id: "toostus-ja-sadamad",
    title: "Tööstus ja sadamad",
    anchorAliases: ["2024"],
    content: (
      <>
        <p>Eesti Traadi objektil tegime töid 2018. aastal ja Kakumäe sadamas 2019. aastal. Module Techi tootmishoones töötasime 2019. ja 2021. aastal ning Favori objektil 2023. aastal.</p>
        <p>
          Pirital olime 2024. aastal avatud Kalevi Jahtklubi sadamahoone ehitusel alltöövõtja.{' '}
          <a href="https://meediapilt.ee/wp-content/uploads/2024/11/EhitusEST-november-2024.pdf#page=15">EhitusEST, november 2024</a>
        </p>
      </>
    ),
  },
  {
    id: "raudteetaristu",
    title: "Raudteetaristu",
    anchorAliases: ["2023", "2026"],
    content: (
      <>
        <p>
          Sõlmisime 2023. aastal Eesti Raudteega lepingu kuue raudteejaama ja Aegviidu–Tapa lõigu turvanguseadmete elektrivarustuse projekteerimiseks ja ehitamiseks.{' '}
          <a href="https://riigihanked.riik.ee/rhr/api/public/v1/notice/3733422/html">2023. aasta hanketulemus</a>
        </p>
        <p>
          2026. aastal sõlmisime Eesti Raudteega lepingud Tallinn-Balti jaama pöörmete elektrisoojenduse uuendamiseks ning Muuga ja Vaivara komplektalajaamade vahetamiseks.{' '}
          <a href="https://infomasin.ee/ettevote/10326381/hanked?roll=voitja">2026. aasta hankeandmed</a>
        </p>
      </>
    ),
  },
  {
    id: "oma-ehitustehnika",
    title: "Oma ehitustehnika",
    content: (
      <>
        <p>Kaablitrasside rajamiseks on meil oma ekskavaatorid ja laadurid. Väiksematel kaevetöödel kasutame näiteks Bobcat E16 ekskavaatorit, mis mahub liikuma ka kitsamas hoovis.</p>
        <p><a href="#tehnika">Vaata ehitustehnikat</a></p>
      </>
    ),
  },
  {
    id: "vorkude-hooldus",
    title: "Võrkude hooldus",
    content: (
      <>
        <p>
          2026. aasta septembris sõlmisime Eesti Raudteega lepingu Tallinna piirkonna jaotusvõrgu maanduse taastamiseks.{' '}
          <a href="https://entity.ee/en/hanked/312804-tallinna-piirkonnas-6-10-kv-maanduste-taastamine">Hanke 312804 tulemus</a>
        </p>
        <p>Olemasolevatel võrkudel teeme nii plaanilist hooldust kui ka remonti. Kui töö eeldab toite katkestamist, tuleb katkestuse aeg kokku leppida enne töö algust.</p>
      </>
    ),
  },
] as const satisfies readonly [TimelineItem, ...TimelineItem[]];

const equipment = [
  {
    model: "JCB 4CX",
    task: "Kaablikraavide kaevamine",
    description: "Ekskavaatorlaaduriga saab kaevata kraavi ja tõsta väljakaevatud pinnast.",
    image: "jcb-4cx.webp",
    alt: "Kollane ekskavaatorlaadur, millel on ees laadimiskopp ja taga kaevekopp",
  },
  {
    model: "Yanmar ViO23",
    task: "Kaevetööd kitsastes kohtades",
    description: "Kompaktse roomikekskavaatoriga pääseb ka hoovi või hoone kõrvale, kus suuremal masinal on raske liikuda.",
    image: "yanmar-vio23.webp",
    alt: "Kollane roomikekskavaator, mille kaevekopp toetub maapinnale",
  },
  {
    model: "Bobcat S175",
    task: "Pinnase teisaldamine",
    description: "Laaduriga saab pinnast objektil ümber tõsta ja vedada materjali sinna, kus kraav vajab tagasitäidet.",
    image: "bobcat-s175.webp",
    alt: "Valge rataslaadur suure esikopaga varjualuse ees",
  },
];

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
              <h1 id="about-page-title">Elektriehitus <span>aastast {company.electricalWorkSince}</span></h1>
              <p>
                Filsi on Tallinnas tegutsev elektriehitusettevõte. Projekteerime, ehitame ja hooldame elektripaigaldisi hoonetes, tööstusobjektidel ja raudteel.
              </p>
              <div className={styles.heroActions}>
                <a className="button button-primary" href="#kontakt">Võta ühendust <ArrowRight size={17} aria-hidden="true" /></a>
                <a className="button button-secondary" href="#ajalugu">Vaata ajalugu <ArrowDown size={17} aria-hidden="true" /></a>
              </div>
            </div>
            <div className={styles.heroPhoto}>
              <Image src="/media/about-electrical-site.webp" alt={aboutImageAlt} fill sizes="(max-width: 879px) 90vw, (max-width: 1440px) 51vw, 710px" preload />
            </div>
          </div>
        </div>
      </section>

      <Timeline
        id="ajalugu"
        title="Filsi lugu"
        items={chapters}
        imageUrl="/media/timeline-power-lines.webp"
        imageAlt=""
      />

      <div className={styles.companySection}>
        <div className={`site-width section-space ${styles.companyLayout}`}>
          <div className={styles.companyStory}>
            <section aria-labelledby="about-work-title">
              <h2 id="about-work-title">Projekteerimisest paigalduseni</h2>
              <p>
                Mõnel objektil on tellijal elektriprojekt juba olemas. Siis saame alustada ehituse ettevalmistusest. Kui projekt on veel tegemata, saame kavandada paigaldise, koostada joonised ja teha ka ehitustööd. Näiteks elektrivõrgu rajamisel paigaldame maste ja kaableid ning alajaamades ühendame, seadistame ja katsetame seadmeid.
              </p>
              <p>
                Kui töö hõlmab uut kaablitrassi, saame oma tehnikaga teha ka kaevetööd. Kaevame kraavi, paigaldame kaitsetorud ja kaablid ning taastame pärast tööd pinnase. Kasutame selleks ekskavaatoreid ja laadureid.
              </p>
              <p>
                Kui tootmishoonesse tuleb uusi seadmeid, tasub kõigepealt välja selgitada, kas olemasolevast elektritoitest piisab. Sellest sõltub, kas töö piirdub hoone juhtmestikuga või tuleb uuendada ka hoone toidet. Kasutuses oleva hoone puhul on oluline teada ka seda, millal saab töödeks voolu katkestada.
              </p>
              <p>
                Kui tellija alles kavandab töid, piisab esialgu objekti aadressist ja kirjeldusest, mida on vaja ehitada või muuta. Olemasolevad joonised aitavad näha, millised paigaldised jäävad kasutusse. Kui töö peab mahtuma kindlasse ajavahemikku, näiteks tootmisseisaku sisse, tasub ka see kohe päringus kirja panna.
              </p>
            </section>
            <section aria-labelledby="about-purpose-title">
              <h2 id="about-purpose-title">Ohutus ja hilisem hooldus</h2>
              <p>
                Meie eesmärk on, et elektripaigaldist oleks ohutu kasutada ja hiljem lihtne hooldada. Juba projekti juures tuleb läbi mõelda, kust kaablid jooksevad ja kuidas hooldaja seadmetele ligi pääseb. Projekteerimistöö juurde kuuluvad joonised ja tehniline dokumentatsioon. Kui hoones on hiljem vaja ühendada uus seade või otsida rikke põhjust, aitavad olemasolevad joonised üles leida õige kaabli või jaotuskilbi.
              </p>
              <p>
                Töötame ka paigaldistega, mis on juba aastaid kasutuses olnud. Jälgime nende seisukorda, hooldame seadmeid ja kõrvaldame rikkeid. See võib tähendada nii hoone elektrisüsteemi remonti kui ka välisvõrgu või raudtee kontaktliinide hooldust.
              </p>
              <p>
                2024. aastal töötas Filsis keskmiselt 16 inimest. Sama aasta tegevusaruandes seadsime 2025. aastaks eesmärgi hoida ja tugevdada oma positsiooni senistel turgudel.{' '}
                <a href="https://www.inforegister.ee/10326381-FILSI-OU/">2024. aasta tegevusaruanne</a>
              </p>
            </section>
          </div>
          <aside className={styles.companyFacts} aria-labelledby="about-facts-title">
            <h2 id="about-facts-title">Filsi lühidalt</h2>
            <dl className={styles.companyDetails}>
              <div><dt>Ärinimi</dt><dd>Osaühing Filsi</dd></div>
              <div><dt>Registrikood</dt><dd>{company.registryCode}</dd></div>
              <div><dt>Asutatud</dt><dd><time dateTime={company.foundedOn}>21.01.1992</time></dd></div>
              <div><dt>Äriregistrisse kantud</dt><dd><time dateTime={company.registeredOn}>18.11.1997</time></dd></div>
              <div><dt>Aadress</dt><dd>{company.street}, {company.postcode} {company.city}</dd></div>
            </dl>
            <a className="text-link mt-2" href={company.registryUrl}>Vaata äriregistrist <ArrowRight size={16} aria-hidden="true" /></a>
          </aside>
        </div>
      </div>
      <section className={styles.equipmentSection} id="tehnika" tabIndex={-1} aria-labelledby="equipment-title">
        <div className="site-width section-space">
          <h2 id="equipment-title">Oma ehitustehnika</h2>
          <p className="section-description mt-4">
            Meie masinapargis on eri suuruses ekskavaatoreid, laadureid ja muid ehitusmasinaid.
            Kaablitrassi rajamisel valime masina selle järgi, kui palju on objektil ruumi ja mida on vaja kaevata või teisaldada.
            Galeriis on kolm näidet meie tehnikast.
          </p>
          <ul className={styles.equipmentGrid} role="list">
            {equipment.map((machine) => (
              <li key={machine.model}>
                <figure>
                  <div className={styles.equipmentPhoto}>
                    <Image
                      src={`/media/equipment/${machine.image}`}
                      alt={machine.alt}
                      fill
                      sizes="(max-width: 599px) 90vw, (max-width: 899px) 45vw, (max-width: 1440px) 30vw, 410px"
                    />
                  </div>
                  <figcaption className={styles.equipmentCaption}>
                    <p className={styles.equipmentModel}>{machine.model}</p>
                    <h3>{machine.task}</h3>
                    <p>{machine.description}</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <p className={styles.equipmentCredit}>Fotod Filsi varasemast tehnikagaleriist.</p>
        </div>
      </section>
      <Contact />
    </>
  );
}
