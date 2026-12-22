import type { Metadata } from "next";
import { ServicePage } from "@/components/service/service-page";
import { contactNetwork as service } from "@/content/contact-network";
import { company } from "@/content/company";
import { homeUrl, siteUrl } from "@/content/seo";

const url = new URL(service.path, siteUrl).href;
const title = "Raudtee kontaktvõrgu ehitus, hooldus ja remont | Filsi OÜ";
const description = service.intro;

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: {
    title, description, url, locale: "et_EE", siteName: company.name, type: "website",
    images: [{ url: service.scene.photo, alt: service.scene.alt }],
  },
  twitter: { card: "summary_large_image", title, description, images: [service.scene.photo] },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: service.title, description, url,
  serviceType: service.works.map((work) => work.title),
  provider: { "@type": "Electrician", "@id": `${homeUrl}#filsi`, name: company.name, url: homeUrl },
};

export default function ContactNetworkPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <ServicePage service={service} />
    </>
  );
}
