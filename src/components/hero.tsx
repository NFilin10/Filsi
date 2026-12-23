import { ArrowDown, ArrowRight } from "lucide-react";
import { company } from "../content/company";
import { HeroVideo } from "./hero-video";
import type {WebsitePhoto} from "@/sanity/lib/image";
import type {HOME_QUERY_RESULT} from "@/sanity/sanity.types";

type HeroContent = NonNullable<HOME_QUERY_RESULT>["copy"];

const defaultFacts = [
  {_key: "register", label: "Äriregistris alates", value: company.registeredOn.slice(0, 4)},
  {_key: "city", label: "Ettevõtte asukoht", value: company.city},
  {_key: "area", label: "Tööpiirkond", value: "Eesti ja välismaa"},
];

export function Hero({content, poster}: {content?: HeroContent; poster?: WebsitePhoto}) {
  const accent = content ? content.heroAccent : "elektritaristut.";
  const facts = content?.facts ?? defaultFacts;

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="site-width hero-content">
          <h1 id="hero-title">
            {content?.heroTitle ?? "Ehitame"}
            {accent && <><br /><span>{accent}</span></>}
          </h1>
          <p className="hero-lead">
            {content?.heroIntro ??
              "Rajame elektrivõrke, raudtee kontaktliine ja alajaamu. Projekteerime, ehitame ja hooldame elektripaigaldisi."}
          </p>
          <div className="hero-actions flex flex-wrap gap-3">
            <a className="button button-primary" href="#kontakt">{content?.heroQuoteLabel ?? "Küsi pakkumist"} <ArrowRight size={18} aria-hidden="true" /></a>
            <a className="button button-secondary" href="#teenused">{content?.heroServicesLabel ?? "Vaata teenuseid"} <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
        </div>
        <HeroVideo poster={poster} />
      </section>
      <div className="facts-bar">
        <dl className="site-width facts-grid" aria-label="Filsi lühidalt">
          {facts.map((fact) => (
            <div key={fact._key}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
          ))}
        </dl>
      </div>
    </>
  );
}
