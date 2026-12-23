import { mainServices, otherServices } from "../content/services";
import type { MetadataRoute } from "next";
import { projectPath, projects } from "../content/projects";
import { aboutUrl, contactUrl, homeUrl, projectsUrl, servicesUrl, siteUrl } from "../content/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: homeUrl },
    { url: aboutUrl },
    { url: contactUrl },
    { url: projectsUrl },
    { url: servicesUrl },
    ...[...mainServices, ...otherServices].map(({ href }) => ({ url: new URL(href, siteUrl).href })),
    ...projects.map(({ slug }) => ({ url: new URL(projectPath(slug), siteUrl).href })),
  ];
}
