import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { company, mapLink } from "../content/company";
import { getContact } from "@/sanity/lib/content";

export async function Contact({label, description}: {label?: string; description?: string}) {
  const contact = await getContact();
  const details = contact?.details;
  const copy = contact?.copy?.inquiryBlock;
  const phone = details?.phone || company.phone;
  const email = details?.email || company.email;
  const address = details?.address || `${company.street}, ${company.postcode} ${company.city}`;

  return (
    <section className="contact-section" id="kontakt" tabIndex={-1} aria-labelledby="contact-title">
      <div className="site-width contact-layout">
        <div>
          <p className="eyebrow">Kontakt</p>
          <h2 id="contact-title">{copy?.heading ?? "Räägime teie projektist"}</h2>
          <p>{description ?? copy?.text ?? "Kirjeldage, kus objekt asub, milliseid töid vajate ja millal soovite nendega alustada."}</p>
          <a className="button button-primary" href={`mailto:${email}?subject=Hinnap%C3%A4ring`}>
            {label ?? copy?.buttonText ?? "Saada hinnapäring"} <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
        <address className="contact-details">
          <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}><Phone size={20} aria-hidden="true" />{phone}</a>
          <a href={`mailto:${email}`}><Mail size={20} aria-hidden="true" />{email}</a>
          <a href={mapLink(address)}><MapPin size={20} aria-hidden="true" />{address}<ArrowUpRight className="map-arrow" size={16} aria-hidden="true" /></a>
        </address>
      </div>
    </section>
  );
}
