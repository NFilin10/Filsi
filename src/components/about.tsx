import { ArrowRight, HardHat, PencilRuler } from "lucide-react";
import {Link} from "@/i18n/navigation";
import {getTranslations} from "next-intl/server";
import { aboutPath } from "../content/company";
import type {HOME_QUERY_RESULT} from "@/sanity/sanity.types";

type AboutCopy = NonNullable<NonNullable<HOME_QUERY_RESULT>["copy"]>["about"];

export async function About({copy}: {copy?: AboutCopy}) {
  const t = await getTranslations("actions");
  return (
    <section className="about-section" id="ettevottest" tabIndex={-1} aria-labelledby="about-title">
      <div className="site-width section-space about-layout">
        <div className="about-copy">
          <p className="eyebrow">{copy?.eyebrow}</p>
          <h2 id="about-title">{copy?.heading}</h2>
          <p>
            {copy?.text}
          </p>
          <Link className="text-link mt-3" href={aboutPath}>{t("learnAboutCompany")} <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <ul className="about-highlights" role="list">
          {copy?.highlights?.map(({_key, heading, text}, index) => {
            const Icon = index % 2 ? HardHat : PencilRuler;
            return (
              <li key={_key}>
                <Icon size={29} strokeWidth={1.6} aria-hidden="true" />
                <h3>{heading}</h3>
                <p>{text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
