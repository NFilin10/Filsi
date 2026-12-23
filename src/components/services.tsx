import { ArrowRight, Cable, Drill, PencilRuler, PlugZap, Wrench } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import type {WebsiteService} from "@/sanity/lib/content";

const serviceIcons = new Map([
  ["interior", PlugZap], ["design", PencilRuler], ["maintenance", Wrench],
  ["excavation", Cable], ["house", Drill], ["construction", Drill],
]);

export function Services({main, other, copy, additionalHeading}: {
  main: WebsiteService[];
  other: WebsiteService[];
  copy?: {heading?: string; text?: string};
  additionalHeading?: string;
}) {
  return (
    <section className="site-width section-space" id="teenused" tabIndex={-1} aria-labelledby="services-title">
      <div className="section-intro">
        <div>
          <p className="eyebrow">Teenused</p>
          <h2 id="services-title">{copy?.heading ?? "Elektriehitus ja hooldus"}</h2>
        </div>
        <p>{copy?.text ?? "Teeme elektritöid taristu- ja tööstusobjektidel ning hoonetes. Vajadusel saame projekteerimise, kaevetööd ja paigalduse teha ühe tööna."}</p>
      </div>
      <div className="service-grid">
        {main.map((service) => (
          <article className="service-card" key={service.id}>
            <div className="service-image">
              {service.photo && <Image src={service.photo.src} alt={service.photo.alt} fill sizes="(max-width: 639px) 90vw, (max-width: 1023px) 44vw, (max-width: 1440px) 30vw, 410px" />}
            </div>
            <div className="service-copy">
              <h3>
                <Link href={service.href}>
                  {service.cardTitle} <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </h3>
              <p>{service.summary}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="additional-services">
        <h3>{additionalHeading ?? "Muud elektri- ja ehitustööd"}</h3>
        <dl>
          {other.map(({id, cardTitle, summary, href, sceneKey}) => {
            const Icon = serviceIcons.get(sceneKey ?? "") ?? Wrench;
            return (
              <div key={id} className="additional-service">
                <dt>
                  <Icon size={20} aria-hidden="true" />
                  <Link href={href} className="inline-flex items-center gap-2 text-blue hover:underline">
                    {cardTitle} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </dt>
                <dd>{summary}</dd>
              </div>
            );
          })}
        </dl>
        <a className="text-link" href="#kontakt">Küsi töö kohta <ArrowRight size={17} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
