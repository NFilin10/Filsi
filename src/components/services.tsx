import { ArrowRight, Cable, Drill, PencilRuler, PlugZap, Wrench } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { mainServices, otherServices } from "../content/services";

const serviceIcons = [PlugZap, PencilRuler, Wrench, Cable, Drill];

export function Services() {
  return (
    <section className="site-width section-space" id="teenused" tabIndex={-1} aria-labelledby="services-title">
      <div className="section-intro">
        <div>
          <p className="eyebrow">Teenused</p>
          <h2 id="services-title">Elektriehitus ja hooldus</h2>
        </div>
        <p>Teeme elektritöid taristu- ja tööstusobjektidel ning hoonetes. Vajadusel saame projekteerimise, kaevetööd ja paigalduse teha ühe tööna.</p>
      </div>
      <div className="service-grid">
        {mainServices.map((service) => (
          <article className="service-card" key={service.title}>
            <div className="service-image">
              <Image src={service.image} alt={service.alt} fill sizes="(max-width: 639px) 90vw, (max-width: 1023px) 44vw, (max-width: 1440px) 30vw, 410px" />
            </div>
            <div className="service-copy">
              <h3>
                <Link href={service.href}>
                  {service.title} <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </h3>
              <p>{service.description}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="additional-services">
        <h3>Muud elektri- ja ehitustööd</h3>
        <dl>
          {otherServices.map(({ title, description, href }, index) => {
            const Icon = serviceIcons[index];
            return (
              <div key={title} className="additional-service">
                <dt><Icon size={20} aria-hidden="true" />{href ? (
                  <Link href={href} className="inline-flex items-center gap-2 text-blue hover:underline">
                    {title} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                ) : title}</dt>
                <dd>{description}</dd>
              </div>
            );
          })}
        </dl>
        <a className="text-link" href="#kontakt">Küsi töö kohta <ArrowRight size={17} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
