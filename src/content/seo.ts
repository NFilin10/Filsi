import {getPathname} from "@/i18n/navigation";
import type {SiteLocale} from "@/i18n/routing";
import { aboutPath, company, contactPath, projectsPath, servicesPath } from "./company";

export const siteUrl = new URL(process.env.SITE_URL || "https://www.filsi.ee");
export const homeUrl = new URL("/", siteUrl).href;
export const aboutUrl = new URL(aboutPath, siteUrl).href;
export const contactUrl = new URL(contactPath, siteUrl).href;
export const servicesUrl = new URL(servicesPath, siteUrl).href;
export const projectsUrl = new URL(projectsPath, siteUrl).href;
export const title = "Elektrivõrkude ehitus ja elektritööd Eestis | Filsi OÜ";
export const description = "Filsi OÜ ehitab elektrivõrke, raudtee kontaktliine ja alajaamu. Projekteerime, ehitame ja hooldame elektripaigaldisi Eestis ja mujal.";

export function serviceOffers(services: Array<{title: string; href: string; summary: string}>) {
  return services.map((service) => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name: service.title,
      url: new URL(service.href, siteUrl).href,
      description: service.summary,
      provider: {"@id": `${homeUrl}#filsi`},
    },
  }));
}

export const homeSchema = (
  locale: SiteLocale,
  services: Parameters<typeof serviceOffers>[0],
  summary: string,
  contact?: {
    phone?: string | null;
    email?: string | null;
    registryCode?: string | null;
    address?: string | null;
  },
) => {
  const localHome = new URL(getPathname({locale, href: "/"}), siteUrl).href;
  return {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${localHome}#website`,
      url: localHome,
      name: company.name,
      inLanguage: locale,
      publisher: { "@id": `${homeUrl}#filsi` },
    },
    {
      "@type": "Electrician",
      "@id": `${homeUrl}#filsi`,
      name: company.name,
      url: homeUrl,
      logo: new URL("/media/filsi-logo.png", siteUrl).href,
      description: summary,
      telephone: contact?.phone || company.phone,
      email: contact?.email || company.email,
      identifier: contact?.registryCode || company.registryCode,
      address: {
        "@type": "PostalAddress",
        streetAddress: contact?.address || company.street,
        addressLocality: company.city,
        postalCode: company.postcode,
        addressCountry: "EE",
      },
      areaServed: { "@type": "Country", name: "Eesti" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: locale === "et" ? "Elektri- ja ehitustööd" : "Electrical and construction services",
        itemListElement: serviceOffers(services),
      },
    },
  ],
  };
};
