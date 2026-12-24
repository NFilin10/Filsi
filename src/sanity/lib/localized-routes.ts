import {cache} from "react";
import {hasLocale} from "next-intl";
import {routing, type SiteLocale} from "@/i18n/routing";
import type {DetailPage} from "@/i18n/navigation";
import type {PUBLIC_ROUTES_QUERY_RESULT} from "../sanity.types";
import {PUBLIC_ROUTES_QUERY} from "./queries/site";
import {sanityFetch} from "./live";

export type LocalizedRecord = {
  id: string;
  pathname: DetailPage;
  slugs: Partial<Record<SiteLocale, string>>;
};

export function localizedRecords(records: PUBLIC_ROUTES_QUERY_RESULT): LocalizedRecord[] {
  return records.map((record) => {
    const slugs: LocalizedRecord["slugs"] = {};
    for (const translation of record.translations ?? []) {
      if (hasLocale(routing.locales, translation.language) && translation.slug) {
        slugs[translation.language] = translation.slug;
      }
    }
    return {
      id: record._id,
      pathname: record._type === "project" ? "/projektid/[slug]" : "/teenused/[slug]",
      slugs,
    };
  });
}

export const getLocalizedRecords = cache(async () => localizedRecords((await sanityFetch({
  query: PUBLIC_ROUTES_QUERY, stega: false,
})).data));
