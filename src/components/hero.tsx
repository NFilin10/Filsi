import { ArrowDown, ArrowRight } from "lucide-react";
import { company } from "../content/company";
import { HeroVideo } from "./hero-video";

export function Hero() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="site-width hero-content">
          <p className="eyebrow hero-eyebrow">Filsi OÜ · Elektriehitus</p>
          <h1 id="hero-title">Ehitame<br /><span>elektritaristut.</span></h1>
          <p className="hero-lead">
            Rajame elektrivõrke, raudtee kontaktliine ja alajaamu. Projekteerime, ehitame ja hooldame elektripaigaldisi üle Eesti.
          </p>
          <div className="hero-actions flex flex-wrap gap-3">
            <a className="button button-primary" href="#kontakt">Küsi pakkumist <ArrowRight size={18} aria-hidden="true" /></a>
            <a className="button button-secondary" href="#teenused">Vaata teenuseid <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
        </div>
        <HeroVideo />
      </section>
      <div className="facts-bar">
        <dl className="site-width facts-grid" aria-label="Filsi lühidalt">
          <div><dt>Asutatud</dt><dd>{company.founded}</dd></div>
          <div><dt>Ettevõtte asukoht</dt><dd>{company.city}</dd></div>
          <div><dt>Tööpiirkond</dt><dd>Üle Eesti</dd></div>
        </dl>
      </div>
    </>
  );
}
