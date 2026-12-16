import type { MetadataRoute } from "next";
import { aboutUrl, homeUrl } from "../content/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: homeUrl }, { url: aboutUrl }];
}
