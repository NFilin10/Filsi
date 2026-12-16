import { company } from "./company";
import { mainServices, otherServices } from "./services";

export const siteUrl = new URL(process.env.SITE_URL || "https://www.filsi.ee");
export const homeUrl = new URL("/", siteUrl).href;
export const title = "Elektrivõrkude ehitus ja elektritööd Eestis | Filsi OÜ";
export const description = "Tallinnas tegutsev Filsi OÜ ehitab elektrivõrke, raudtee kontaktliine ja alajaamu ning projekteerib ja hooldab elektripaigaldisi üle Eesti.";

export const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      url: homeUrl,
      name: company.name,
      inLanguage: "et",
      publisher: { "@id": `${homeUrl}#filsi` },
    },
    {
      "@type": "Electrician",
      "@id": `${homeUrl}#filsi`,
      name: company.name,
      url: homeUrl,
      logo: new URL("/media/filsi-logo.png", siteUrl).href,
      description,
      telephone: company.phone,
      email: company.email,
      identifier: company.registryCode,
      address: {
        "@type": "PostalAddress",
        streetAddress: company.street,
        addressLocality: company.city,
        postalCode: company.postcode,
        addressCountry: "EE",
      },
      areaServed: { "@type": "Country", name: "Eesti" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Elektri- ja ehitustööd",
        itemListElement: [...mainServices, ...otherServices].map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.title,
            description: service.description,
          },
        })),
      },
    },
  ],
};
