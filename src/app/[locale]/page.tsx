import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { Partners } from "@/components/partners";
import { Projects } from "@/components/projects";
import { Services } from "@/components/services";
import {getContact, getHome, getProjects, getServices} from "@/sanity/lib/content";
import {editorialPhoto} from "@/sanity/lib/image";
import {seoValues, siteMetadata} from "@/sanity/lib/metadata";

import {getLocale} from "next-intl/server";
import { homeSchema } from "@/content/seo";

export async function generateMetadata() {
  const [locale, home] = await Promise.all([getLocale(), getHome()]);
  return siteMetadata(locale, "/", seoValues(locale, home?.copy?.seo, {
    title: "Filsi OÜ",
    description: home?.copy?.heroIntro ?? "",
  }));
}

export default async function Home() {
  const [locale, home, {projects}, catalog, contact] = await Promise.all([
    getLocale(), getHome(), getProjects(), getServices(), getContact(),
  ]);
  const copy = home?.copy;
  const projectsById = new Map(projects.map((project) => [project.id, project]));
  const featured = (home?.featuredIds ?? []).flatMap((id) => {
    const project = projectsById.get(id);
    return project ? [project] : [];
  });
  const partners = (home?.partners ?? []).flatMap(({_key, name, logo}) => {
    const photo = editorialPhoto(logo, locale, 480);
    return photo ? [{id: _key, name, photo}] : [];
  });
  const schema = homeSchema(locale, [...catalog.main, ...catalog.other], copy?.seo?.metaDescription || copy?.heroIntro || "", contact?.details ?? undefined);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <Hero content={copy} poster={editorialPhoto(home?.heroPoster, locale, 1920)} />
      <About copy={copy?.about} />
      <Services main={catalog.main} other={catalog.other} copy={copy?.servicesIntro} additionalHeading={catalog.copy?.additionalHeading} />
      <Projects items={featured} copy={copy?.projectsIntro} />
      {partners.length > 0 && <Partners heading={copy?.partnersHeading} partners={partners} />}
      <Contact />
    </>
  );
}
