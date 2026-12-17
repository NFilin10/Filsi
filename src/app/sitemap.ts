import type { MetadataRoute } from "next";
import { aboutUrl, contactUrl, homeUrl } from "../content/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: homeUrl }, { url: aboutUrl }, { url: contactUrl }];
}
