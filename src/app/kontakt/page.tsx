import { ArrowUpRight, ChevronRight, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { company, mapLink } from "@/content/company";
import { contactUrl, homeUrl } from "@/content/seo";
import { ContactForm } from "./contact-form";
import {RichText} from "@/components/rich-text";
import {getContact} from "@/sanity/lib/content";
import {seoValues, siteMetadata} from "@/sanity/lib/metadata";
import { contactFields, type ContactFormErrors, type ContactFormState } from "./form-state";
import styles from "./contact-page.module.css";

const defaultAddress = `${company.street}, ${company.postcode} ${company.city}`;
const defaults = {
  title: "Kontakt | Filsi OÜ",
  description: `Filsi OÜ kontaktandmed. Elektritööde hinnapakkumiseks helistage ${company.phone} või kirjutage ${company.email}. Aadress: ${defaultAddress}.`,
};

export async function generateMetadata() {
  const page = await getContact();
  return siteMetadata(contactUrl, seoValues(page?.copy?.seo, defaults));
}

function readField(data: FormData, key: keyof typeof contactFields) {
  const value = data.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export default async function ContactPage() {
  await connection();
  const page = await getContact();
  const copy = page?.copy;
  const details = page?.details;
  const phone = details?.phone || company.phone;
  const email = details?.email || company.email;
  const address = details?.address || defaultAddress;
  const seo = seoValues(copy?.seo, defaults);
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: contactUrl,
    name: seo.title,
    description: seo.description,
    inLanguage: "et",
    isPartOf: {"@id": `${homeUrl}#website`},
    mainEntity: {
      "@id": `${homeUrl}#filsi`,
      "@type": "Electrician",
      name: company.name,
      telephone: phone,
      email,
      address: {"@type": "PostalAddress", streetAddress: address, addressCountry: "EE"},
    },
  };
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
            <h1>{copy?.title ?? "Võtke ühendust"}</h1>
            <p className={styles.intro}>
              {copy?.intro ?? "Hinnapakkumiseks saatke meile objekti asukoht ja tööde kirjeldus. Kui töödel on kindel tähtaeg, lisage ka see."}
            </p>
            <address className={styles.channels}>
              <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>
                <Phone size={20} aria-hidden="true" />
                <span><span className={styles.caption}>Telefon</span><strong>{phone}</strong></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a href={`mailto:${email}`}>
                <Mail size={20} aria-hidden="true" />
                <span><span className={styles.caption}>E-post</span><strong>{email}</strong></span>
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
              <a href={details?.registryLink || company.registryUrl}>Registrikood {details?.registryCode || company.registryCode}</a>
            </p>
          </div>
          <ContactForm action={checkForm} title={copy?.formTitle} notice={copy?.formNotice?.length ? <RichText value={copy.formNotice} /> : undefined} email={email} />
        </div>
      </div>
    </div>
  );
}
