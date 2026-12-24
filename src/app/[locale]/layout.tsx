import type {ReactNode} from "react";
import {Analytics} from "@vercel/analytics/next";
import {hasLocale, NextIntlClientProvider} from "next-intl";
import {getTranslations, setRequestLocale} from "next-intl/server";
import {notFound} from "next/navigation";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {SmoothScroll} from "@/components/smooth-scroll";
import {routing} from "@/i18n/routing";
import {getLocalizedRecords} from "@/sanity/lib/localized-routes";

export default async function WebsiteLayout({children, params}: {
  children: ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, records] = await Promise.all([getTranslations("navigation"), getLocalizedRecords()]);

  return (
    <NextIntlClientProvider>
      <a className="skip-link" href="#sisu">{t("skipToContent")}</a>
      <SiteHeader records={records} />
      <main id="sisu" tabIndex={-1}>{children}</main>
      <SiteFooter />
      <SmoothScroll />
      <Analytics />
    </NextIntlClientProvider>
  );
}
