import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { company, contactPath, mapLink } from "../content/company";
import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import { getContact } from "@/sanity/lib/content";

export async function Contact({requestQuote, description, plainDetails}: {requestQuote?: boolean; description?: string; plainDetails?: boolean}) {
  const [contact, t] = await Promise.all([getContact(), getTranslations()]);
  const details = contact?.details;
  const copy = contact?.copy?.inquiryBlock;
  const phone = details?.phone || company.phone;
  const email = details?.email || company.email;
  const address = details?.address || `${company.street}, ${company.postcode} ${company.city}`;

  return (
    <section className="contact-section" id="kontakt" tabIndex={-1} aria-labelledby="contact-title">
      <div className="site-width contact-layout">
        <div>
          <p className="eyebrow">{t("navigation.contact")}</p>
          <h2 id="contact-title">{copy?.heading}</h2>
          <p>{description ?? copy?.text}</p>
          <Link className="button button-primary" href={contactPath}>
            {t(requestQuote ? "actions.requestQuote" : "actions.sendQuoteRequest")} <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <address className="contact-details">
          {plainDetails ? (
            <>
              <span><Phone size={20} aria-hidden="true" />{phone}</span>
              <span><Mail size={20} aria-hidden="true" />{email}</span>
              <span><MapPin size={20} aria-hidden="true" />{address}</span>
            </>
          ) : (
            <>
              <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}><Phone size={20} aria-hidden="true" />{phone}</a>
              <a href={`mailto:${email}`}><Mail size={20} aria-hidden="true" />{email}</a>
              <a href={mapLink(address)}><MapPin size={20} aria-hidden="true" />{address}<ArrowUpRight className="map-arrow" size={16} aria-hidden="true" /></a>
            </>
          )}
        </address>
      </div>
    </section>
  );
}
