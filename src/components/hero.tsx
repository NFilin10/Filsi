import { ArrowDown, ArrowRight } from "lucide-react";
import {getTranslations} from "next-intl/server";
import {contactPath} from "@/content/company";
import {Link} from "@/i18n/navigation";
import { HeroVideo } from "./hero-video";
import type {WebsitePhoto} from "@/sanity/lib/image";
import type {HOME_QUERY_RESULT} from "@/sanity/sanity.types";

type HeroContent = NonNullable<HOME_QUERY_RESULT>["copy"];

export async function Hero({content, poster}: {content?: HeroContent; poster?: WebsitePhoto}) {
  const t = await getTranslations();
  const accent = content?.heroAccent;
  const facts = content?.facts ?? [];

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="site-width hero-content">
          <h1 id="hero-title">
            {content?.heroTitle}
            {accent && <><br /><span>{accent}</span></>}
          </h1>
          <p className="hero-lead">
            {content?.heroIntro}
          </p>
          <div className="hero-actions flex flex-wrap gap-3">
            <Link className="button button-primary" href={contactPath}>{t("actions.requestQuote")} <ArrowRight size={18} aria-hidden="true" /></Link>
            <a className="button button-secondary" href="#teenused">{t("actions.viewServices")} <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
        </div>
        <HeroVideo poster={poster} />
      </section>
      <div className="facts-bar">
        <dl className="site-width facts-grid" aria-label={t("companyFacts.label")}>
          {facts.map((fact) => (
            <div key={fact._key}><dt>{/^(Äriregistris alates|Registered since)$/i.test(fact.label ?? "") ? t("companyFacts.electricalWorkSince") : fact.label}</dt><dd>{fact.value}</dd></div>
          ))}
        </dl>
      </div>
    </>
  );
}
