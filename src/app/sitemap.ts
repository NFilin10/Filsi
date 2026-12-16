import type { MetadataRoute } from "next";
import { homeUrl } from "../content/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: homeUrl }];
}
