import type {MetadataRoute} from "next";
import {projectPath} from "@/content/projects";
import {aboutUrl, contactUrl, homeUrl, projectsUrl, servicesUrl, siteUrl} from "@/content/seo";
import {client} from "@/sanity/lib/client";
import {servicePath, siteLanguage} from "@/sanity/lib/content";
import {PUBLIC_ROUTES_QUERY} from "@/sanity/lib/queries/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = await client.withConfig({useCdn: false, perspective: "published"}).fetch(
    PUBLIC_ROUTES_QUERY, {language: siteLanguage}, {cache: "no-store"},
  );
  return [
    {url: homeUrl},
    {url: aboutUrl},
    {url: contactUrl},
    {url: projectsUrl},
    {url: servicesUrl},
    ...routes.flatMap(({_type, slug}) => {
      if (!slug) return [];
      const path = _type === "project" ? projectPath(slug) : servicePath(slug);
      return [{url: new URL(path, siteUrl).href}];
    }),
  ];
}
