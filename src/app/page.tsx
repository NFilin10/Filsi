import type { Metadata } from "next";
import { About } from "../components/about";
import { Contact } from "../components/contact";
import { Hero } from "../components/hero";
import { Partners } from "../components/partners";
import { Projects } from "../components/projects";
import { Services } from "../components/services";

import { description, homeSchema, homeUrl, title } from "../content/seo";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: homeUrl },
  openGraph: {
    title,
    description,
    url: homeUrl,
    locale: "et_EE",
    siteName: "Filsi OÜ",
    type: "website",
    images: [{ url: "/media/social-cover.jpg", width: 1200, height: 630, alt: "Välialajaam õhtuhämaruses" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/media/social-cover.jpg"] },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <About />
      <Services />
      <Projects />
      <Partners />
      <Contact />
    </>
  );
}
