import type {MetadataRoute} from "next";
import {routing} from "@/i18n/routing";
import type {SitePage} from "@/i18n/navigation";
import {absolutePage, alternatePages} from "@/sanity/lib/metadata";
import {getLocalizedRecords} from "@/sanity/lib/localized-routes";

const pages: SitePage[] = ["/", "/meist", "/kontakt", "/projektid", "/teenused"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const records = await getLocalizedRecords();
  return [
    ...pages.flatMap((page) => routing.locales.map((locale) => ({
      url: absolutePage(locale, page),
      alternates: {languages: alternatePages(page)},
    }))),
    ...records.flatMap(({pathname, slugs}) => routing.locales.flatMap((locale) => {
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
