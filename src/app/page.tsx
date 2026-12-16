import { Hero } from "../components/hero";
import { Services } from "../components/services";
import { SiteHeader } from "../components/site-header";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#sisu">Liigu põhisisu juurde</a>
      <SiteHeader />
      <main id="sisu" tabIndex={-1}>
        <Hero />
        <Services />
      </main>
    </>
  );
}
