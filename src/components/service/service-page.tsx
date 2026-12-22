import type { Metadata } from "next";
import { company, servicesPath } from "@/content/company";
import { homeUrl, siteUrl } from "@/content/seo";
import { ArrowDown, ArrowUpRight, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Contact } from "../contact";
import { ServiceStory, type ServiceScene } from "./service-story";
import styles from "./service.module.css";

type Service = {
  path: string;
  socialImage: { url: string; alt: string };
  title: string;
  intro: string;
  works: readonly { title: string; text: string }[];
  expertise: { title: string; text: string; detail: string };
  inquiry: string;
  scene: ServiceScene;
};

export function serviceMetadata(service: Service, title: string): Metadata {
  const url = new URL(service.path, siteUrl).href;
  const description = service.intro;

  return {
    title, description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, locale: "et_EE", siteName: company.name, type: "website",
      images: [service.socialImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [service.socialImage.url] },
  };
}

export function ServicePage({ service }: { service: Service }) {
  const { title, intro, works, expertise, scene } = service;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title, description: service.intro, url: new URL(service.path, siteUrl).href,
    serviceType: service.works.map((work) => work.title),
    provider: { "@type": "Electrician", "@id": `${homeUrl}#filsi`, name: company.name, url: homeUrl },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <ServiceStory scene={scene}>
        <section className={styles.intro}>
          <nav aria-label="Asukoht veebilehel">
            <Link href="/">Avaleht</Link><ChevronRight size={14} aria-hidden="true" />
            <Link href={servicesPath}>Teenused</Link>
          </nav>
          <div>
            <h1>{title}</h1>
            <p>{intro}</p>
            <div className={styles.actions}>
              <a className="button button-primary" href="#kontakt">Küsi pakkumist <ArrowUpRight size={18} aria-hidden="true" /></a>
              <a className="text-link" href="#tood"><ArrowDown size={17} aria-hidden="true" /> Meie tööd</a>
            </div>
          </div>
        </section>
        <section id="tood" tabIndex={-1} className={styles.works}>
          <h2>Meie tööd</h2>
          {works.map((work) => (
            <div key={work.title}>
              <h3>{work.title}</h3>
              <p>{work.text}</p>
            </div>
          ))}
        </section>
        <section>
          <h2>{expertise.title}</h2>
          <p>{expertise.text}</p>
          <p>{expertise.detail}</p>
        </section>
      </ServiceStory>
      <Contact label="Küsi pakkumist" description={service.inquiry} />
    </>
  );
}
