import { ArrowRight, HardHat, PencilRuler } from "lucide-react";
import Link from "next/link";
import { aboutPath, company } from "../content/company";
import type {HOME_QUERY_RESULT} from "@/sanity/sanity.types";

type AboutCopy = NonNullable<NonNullable<HOME_QUERY_RESULT>["copy"]>["about"];

const defaultHighlights = [
  {_key: "work", heading: "Projektist ehituseni", text: "Kui töö hõlmab nii projekteerimist kui ka ehitust, saame mõlemad enda peale võtta."},
  {_key: "equipment", heading: "Oma ehitustehnika", text: "Kaevetöödel ja kaablitrasside rajamisel kasutame oma masinaid."},
];

export function About({copy}: {copy?: AboutCopy}) {
  return (
    <section className="about-section" id="ettevottest" tabIndex={-1} aria-labelledby="about-title">
      <div className="site-width section-space about-layout">
        <div className="about-copy">
          <p className="eyebrow">{copy?.eyebrow ?? "Ettevõttest"}</p>
          <h2 id="about-title">{copy?.heading ?? "Üle veerand sajandi elektriehituses"}</h2>
          <p>
            {copy?.text ?? `Filsi alustas elektritöödega ${company.electricalWorkSince}. aastal. Oleme sellest ajast töötanud tehastes, sadamates ja raudteel. Enamik meie objekte asub Eestis, kuid töötame ka välismaal.`}
          </p>
          <Link className="text-link mt-3" href={aboutPath}>Lähemalt ettevõttest <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <ul className="about-highlights" role="list">
          {(copy?.highlights ?? defaultHighlights).map(({_key, heading, text}, index) => {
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
