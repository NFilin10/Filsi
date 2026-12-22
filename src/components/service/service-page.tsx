import { ArrowDown, ArrowUpRight, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Contact } from "../contact";
import { ServiceStory, type ServiceScene } from "./service-story";
import styles from "./service.module.css";

type Service = {
  title: string;
  intro: string;
  works: readonly { title: string; text: string }[];
  expertise: { title: string; text: string; detail: string };
  inquiry: string;
  scene: ServiceScene;
};

export function ServicePage({ service }: { service: Service }) {
  const { title, intro, works, expertise, scene } = service;
  return (
    <>
      <ServiceStory scene={scene}>
        <section className={styles.intro}>
          <nav aria-label="Asukoht veebilehel">
            <Link href="/">Avaleht</Link><ChevronRight size={14} aria-hidden="true" />
            <Link href="/#teenused">Teenused</Link>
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
