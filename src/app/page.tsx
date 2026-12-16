import { About } from "../components/about";
import { Contact } from "../components/contact";
import { Hero } from "../components/hero";
import { Projects } from "../components/projects";
import { Services } from "../components/services";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#sisu">Liigu põhisisu juurde</a>
      <SiteHeader />
      <main id="sisu" tabIndex={-1}>
        <Hero />
        <Services />
        <Projects />
        <About />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
