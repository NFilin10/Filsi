import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { siteUrl } from "../content/seo";
import { SanityLive } from "@/sanity/lib/live";
import "./globals.css";

export const metadata: Metadata = { metadataBase: siteUrl };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="et" data-scroll-behavior="smooth">
      <body id="algus">
        <a className="skip-link" href="#sisu">Liigu põhisisu juurde</a>
        <SiteHeader />
        <main id="sisu" tabIndex={-1}>{children}</main>
        <SiteFooter />
        <SanityLive />
      </body>
    </html>
  );
}
