import type { MetadataRoute } from "next";
import { projectPath, projects } from "../content/projects";
import { aboutUrl, contactUrl, homeUrl, projectsUrl, siteUrl } from "../content/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: homeUrl },
    { url: aboutUrl },
    { url: contactUrl },
    { url: projectsUrl },
    ...projects.map(({ slug }) => ({ url: new URL(projectPath(slug), siteUrl).href })),
  ];
}
