import { ArrowUpRight, ChevronRight, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { company, mapLink } from "@/content/company";
import { contactUrl, homeUrl } from "@/content/seo";
import { ContactForm } from "./contact-form";
import { contactFields, type ContactFormErrors, type ContactFormState } from "./form-state";
import styles from "./contact-page.module.css";

const address = `${company.street}, ${company.postcode} ${company.city}`;
const title = "Kontakt | Filsi OÜ";
const description = `Filsi OÜ kontaktandmed. Elektritööde hinnapakkumiseks helistage ${company.phone} või kirjutage ${company.email}. Aadress: ${address}.`;
const socialImage = "/media/social-cover.jpg";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: contactUrl },
  openGraph: {
    title,
    description,
    url: contactUrl,
    locale: "et_EE",
    siteName: company.name,
    type: "website",
    images: [{ url: socialImage, width: 1200, height: 630, alt: "Välialajaam õhtuhämaruses" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

const contactSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  url: contactUrl,
  name: title,
  description,
  inLanguage: "et",
  isPartOf: { "@id": `${homeUrl}#website` },
  mainEntity: {
    "@id": `${homeUrl}#filsi`,
    "@type": "Electrician",
    name: company.name,
    telephone: company.phone,
    email: company.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: company.street,
      postalCode: company.postcode,
      addressLocality: company.city,
      addressCountry: "EE",
    },
  },
};

function readField(data: FormData, key: keyof typeof contactFields) {
  const value = data.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export default async function ContactPage() {
  await connection();
  // Next.js encrypts the timestamp captured by this form's Server Action.
  // eslint-disable-next-line react-hooks/purity -- This value is issued at request time for the Server Action.
  const formOpenedAt = Date.now();

  async function checkForm(
    _previousState: ContactFormState,
    data: FormData,
  ): Promise<ContactFormState> {
    "use server";

    if (data.get("website") !== "" || Date.now() - formOpenedAt < 1200) {
      return { status: "blocked" };
    }

    const name = readField(data, "name");
    const email = readField(data, "email");
    const message = readField(data, "message");
    const errors: ContactFormErrors = {};

    if (!name || name.length > contactFields.name.maxLength) {
      errors.name = `Sisestage nimi (kuni ${contactFields.name.maxLength} märki).`;
    }
    if (email.length > contactFields.email.maxLength || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Sisestage kehtiv e-posti aadress.";
    }
    if (!message || message.length > contactFields.message.maxLength) {
      errors.message = `Sisestage sõnum (kuni ${contactFields.message.maxLength} märki).`;
    }

    return Object.keys(errors).length ? { status: "invalid", errors } : { status: "checked" };
  }

  return (
    <div className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema).replace(/</g, "\\u003c") }} />
      <div className="site-width">
        <nav className={styles.breadcrumbs} aria-label="Asukoht veebilehel">
          <ol>
            <li><Link href="/">Avaleht</Link></li>
            <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">Kontakt</span></li>
          </ol>
        </nav>
        <div className={styles.layout}>
          <div className={styles.details}>
            <h1>Võtke ühendust</h1>
            <p className={styles.intro}>
              Hinnapakkumiseks saatke meile objekti asukoht ja tööde kirjeldus. Kui töödel on kindel tähtaeg, lisage ka see.
            </p>
            <address className={styles.channels}>
              <a href={company.phoneLink}>
                <Phone size={20} aria-hidden="true" />
                <span><span className={styles.caption}>Telefon</span><strong>{company.phone}</strong></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a href={`mailto:${company.email}`}>
                <Mail size={20} aria-hidden="true" />
                <span><span className={styles.caption}>E-post</span><strong>{company.email}</strong></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a href={mapLink(address)}>
                <MapPin size={20} aria-hidden="true" />
                <span><span className={styles.caption}>Aadress kaardil</span><strong>{address}</strong></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </address>
            <p className={styles.registry}>
              {company.name}<span aria-hidden="true"> / </span>
              <a href={company.registryUrl}>Registrikood {company.registryCode}</a>
            </p>
          </div>
          <ContactForm action={checkForm} />
        </div>
      </div>
    </div>
  );
}
