import { ArrowRight, HardHat, PencilRuler } from "lucide-react";
import Link from "next/link";
import { aboutPath, company } from "../content/company";

export function About() {
  return (
    <section className="about-section" id="ettevottest" tabIndex={-1} aria-labelledby="about-title">
      <div className="site-width section-space about-layout">
        <div className="about-copy">
          <p className="eyebrow">Ettevõttest</p>
          <h2 id="about-title">Üle veerand sajandi elektriehituses</h2>
          <p>
            Filsi alustas elektritöödega {company.electricalWorkSince}. aastal. Oleme sellest ajast töötanud tehastes, sadamates ja raudteel.
            Enamik meie objekte asub Eestis, kuid töötame ka välismaal.
          </p>
          <Link className="text-link mt-3" href={aboutPath}>Lähemalt ettevõttest <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <ul className="about-highlights" role="list">
          <li>
            <PencilRuler size={29} strokeWidth={1.6} aria-hidden="true" />
            <h3>Projektist ehituseni</h3>
            <p>Kui töö hõlmab nii projekteerimist kui ka ehitust, saame mõlemad enda peale võtta.</p>
          </li>
          <li>
            <HardHat size={29} strokeWidth={1.6} aria-hidden="true" />
            <h3>Oma ehitustehnika</h3>
            <p>Kaevetöödel ja kaablitrasside rajamisel kasutame oma masinaid.</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
