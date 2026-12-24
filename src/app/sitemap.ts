import type {MetadataRoute} from "next";
import {routing} from "@/i18n/routing";
import type {SitePage} from "@/i18n/navigation";
import {client} from "@/sanity/lib/client";
import {absolutePage, alternatePages} from "@/sanity/lib/metadata";
import {PUBLIC_ROUTES_QUERY} from "@/sanity/lib/queries/site";
import {localizedRecords} from "@/sanity/lib/localized-routes";

const pages: SitePage[] = ["/", "/meist", "/kontakt", "/projektid", "/teenused"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const documents = await client.withConfig({useCdn: false, perspective: "published"}).fetch(
    PUBLIC_ROUTES_QUERY, {}, {cache: "no-store"},
  );
  return [
    ...pages.flatMap((page) => routing.locales.map((locale) => ({
      url: absolutePage(locale, page),
      alternates: {languages: alternatePages(page)},
    }))),
    ...localizedRecords(documents).flatMap(({pathname, slugs}) => routing.locales.flatMap((locale) => {
      const slug = slugs[locale];
      if (!slug) return [];
      const href = {pathname, params: {slug}};
      return [{
        url: absolutePage(locale, href),
        alternates: {languages: alternatePages(href, slugs)},
      }];
    })),
  ];
}
