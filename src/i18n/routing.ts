import {defineRouting} from "next-intl/routing";

export const routing = defineRouting({
  locales: ["et", "en"],
  defaultLocale: "et",
  localePrefix: "as-needed",
  localeDetection: false,
  localeCookie: false,
  alternateLinks: false,
  pathnames: {
    "/": "/",
    "/meist": {et: "/meist", en: "/about"},
    "/kontakt": {et: "/kontakt", en: "/contact"},
    "/projektid": {et: "/projektid", en: "/projects"},
    "/projektid/[slug]": {et: "/projektid/[slug]", en: "/projects/[slug]"},
    "/teenused": {et: "/teenused", en: "/services"},
    "/teenused/[slug]": {et: "/teenused/[slug]", en: "/services/[slug]"},
  },
});

export type SiteLocale = (typeof routing.locales)[number];
