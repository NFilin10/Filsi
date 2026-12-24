import { ArrowUpRight, ChevronRight, Mail, MapPin, Phone } from "lucide-react";
import {getPathname, Link} from "@/i18n/navigation";
import {getLocale, getTranslations} from "next-intl/server";
import { connection } from "next/server";
import { company, mapLink } from "@/content/company";
import { homeUrl } from "@/content/seo";
import { ContactForm } from "./contact-form";
import {getContact} from "@/sanity/lib/content";
import {absolutePage, seoValues, siteMetadata} from "@/sanity/lib/metadata";
import { contactFields, type ContactFormErrors, type ContactFormState } from "./form-state";
import styles from "./contact-page.module.css";

const defaultAddress = `${company.street}, ${company.postcode} ${company.city}`;
export async function generateMetadata() {
  const [locale, page, t] = await Promise.all([getLocale(), getContact(), getTranslations("navigation")]);
  return siteMetadata(locale, "/kontakt", seoValues(locale, page?.copy?.seo, {
    title: `${t("contact")} | Filsi OÜ`, description: page?.copy?.intro ?? "",
  }));
}

function readField(data: FormData, key: keyof typeof contactFields) {
  const value = data.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export default async function ContactPage() {
  await connection();
  const [locale, page, t] = await Promise.all([getLocale(), getContact(), getTranslations()]);
  const contactUrl = absolutePage(locale, "/kontakt");
  const copy = page?.copy;
  const details = page?.details;
  const phone = details?.phone || company.phone;
  const email = details?.email || company.email;
  const address = details?.address || defaultAddress;
  const seo = seoValues(locale, copy?.seo, {title: t("navigation.contact"), description: copy?.intro ?? ""});
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: contactUrl,
    name: seo.title,
    description: seo.description,
    inLanguage: locale,
    isPartOf: {"@id": `${absolutePage(locale, "/")}#website`},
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

    // This Server Action runs in response to a form submission.
    // eslint-disable-next-line react-hooks/purity
    const submittedAt = Date.now();
    if (data.get("website") !== "" || submittedAt - formOpenedAt < 1200) {
      return { status: "blocked" };
    }

    const name = readField(data, "name");
    const email = readField(data, "email");
    const message = readField(data, "message");
    const errors: ContactFormErrors = {};
    const errorsText = await getTranslations({locale, namespace: "contact.form.errors"});

    if (!name || name.length > contactFields.name.maxLength) {
      errors.name = errorsText("name", {maxLength: contactFields.name.maxLength});
    }
    if (email.length > contactFields.email.maxLength || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = errorsText("email");
    }
    if (!message || message.length > contactFields.message.maxLength) {
      errors.message = errorsText("message", {maxLength: contactFields.message.maxLength});
    }

    return Object.keys(errors).length ? { status: "invalid", errors } : { status: "checked" };
  }

  return (
    <div className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema).replace(/</g, "\\u003c") }} />
      <div className="site-width">
        <nav className={styles.breadcrumbs} aria-label={t("navigation.breadcrumbs")}>
          <ol>
            <li><Link href="/">{t("navigation.home")}</Link></li>
            <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{t("navigation.contact")}</span></li>
          </ol>
        </nav>
        <div className={styles.layout}>
          <div className={styles.details}>
            <h1>{copy?.title ?? t("actions.getInTouch")}</h1>
            <p className={styles.intro}>
              {copy?.intro}
            </p>
            <address className={styles.channels}>
              <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>
                <Phone size={20} aria-hidden="true" />
                <span><span className={styles.caption}>{t("contact.phone")}</span><strong>{phone}</strong></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a href={`mailto:${email}`}>
                <Mail size={20} aria-hidden="true" />
                <span><span className={styles.caption}>{t("contact.email")}</span><strong>{email}</strong></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a href={mapLink(address)}>
                <MapPin size={20} aria-hidden="true" />
                <span><span className={styles.caption}>{t("contact.mapAddress")}</span><strong>{address}</strong></span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </address>
            <p className={styles.registry}>
              {company.name}<span aria-hidden="true"> / </span>
              <a href={details?.registryLink || company.registryUrl}>{t("companyFacts.registryCode")} {details?.registryCode || company.registryCode}</a>
            </p>
          </div>
          <ContactForm action={checkForm} permalink={getPathname({locale, href: "/kontakt"})} email={email} />
        </div>
      </div>
    </div>
  );
}
