import { HardHat, PencilRuler } from "lucide-react";

export function About() {
  return (
    <section className="about-section" id="ettevottest" tabIndex={-1} aria-labelledby="about-title">
      <div className="site-width section-space about-layout">
        <div className="about-copy">
          <p className="eyebrow">Ettevõttest</p>
          <h2 id="about-title">Üle veerand sajandi elektriehituses</h2>
          <p>
            Filsi alustas Tallinnas 1997. aastal. Oleme sellest ajast teinud elektritöid tehastes, sadamates ja raudteel.
            Enamik meie objekte asub Eestis, kuid töötame ka välismaal.
          </p>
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
