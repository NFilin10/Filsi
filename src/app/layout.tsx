import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import {getLocale} from "next-intl/server";
import {SanityLive} from "@/sanity/lib/live";
import { siteUrl } from "../content/seo";
import "./globals.css";

export const metadata: Metadata = { metadataBase: siteUrl };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body id="algus">{children}<SanityLive /></body>
    </html>
  );
}
