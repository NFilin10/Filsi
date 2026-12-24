import {createNavigation} from "next-intl/navigation";
import {routing, type SiteLocale} from "./routing";

export const {Link, getPathname, usePathname} = createNavigation(routing);
export type SitePage = "/" | "/meist" | "/kontakt" | "/projektid" | "/teenused";
export type DetailPage = "/projektid/[slug]" | "/teenused/[slug]";
export type LocalizedHref = SitePage | {pathname: DetailPage; params: {slug: string}};

export function projectPath(slug: string, locale: SiteLocale) {
  return getPathname({locale, href: {pathname: "/projektid/[slug]", params: {slug}}});
}

export function servicePath(slug: string, locale: SiteLocale) {
  return getPathname({locale, href: {pathname: "/teenused/[slug]", params: {slug}}});
}
