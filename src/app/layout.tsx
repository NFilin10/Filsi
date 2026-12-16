import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import { siteUrl } from "../content/seo";
import "./globals.css";

export const metadata: Metadata = { metadataBase: siteUrl };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="et">
      <body id="algus">{children}</body>
    </html>
  );
}
