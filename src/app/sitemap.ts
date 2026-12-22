import { maintenance } from "../content/maintenance";
import { interior } from "../content/interior";
import { excavation } from "../content/excavation";
import { design } from "../content/design";
import { substation } from "../content/substation";
import { powerLines } from "../content/power-lines";
import { contactNetwork } from "../content/contact-network";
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
    { url: new URL(maintenance.path, siteUrl).href },
    { url: new URL(interior.path, siteUrl).href },
    { url: new URL(excavation.path, siteUrl).href },
    { url: new URL(design.path, siteUrl).href },
    { url: new URL(powerLines.path, siteUrl).href },
    { url: new URL(contactNetwork.path, siteUrl).href },
    { url: new URL(substation.path, siteUrl).href },
    ...projects.map(({ slug }) => ({ url: new URL(projectPath(slug), siteUrl).href })),
  ];
}
