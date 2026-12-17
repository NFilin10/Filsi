import type { MetadataRoute } from "next";
import { aboutUrl, contactUrl, homeUrl, projectsUrl } from "../content/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: homeUrl }, { url: aboutUrl }, { url: contactUrl }, { url: projectsUrl }];
}
