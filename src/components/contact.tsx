import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { company, inquiryLink, mapLink } from "../content/company";

export function Contact({
  label = "Saada hinnapäring",
  description = "Kirjeldage, kus objekt asub, milliseid töid vajate ja millal soovite nendega alustada.",
}: { label?: string; description?: string }) {
  const address = `${company.street}, ${company.postcode} ${company.city}`;

  return (
    <section className="contact-section" id="kontakt" tabIndex={-1} aria-labelledby="contact-title">
      <div className="site-width contact-layout">
        <div>
          <p className="eyebrow">Kontakt</p>
          <h2 id="contact-title">Räägime teie projektist</h2>
          <p>{description}</p>
          <a className="button button-primary" href={inquiryLink}>
            {label} <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
        <address className="contact-details">
          <a href={company.phoneLink}><Phone size={20} aria-hidden="true" />{company.phone}</a>
          <a href={`mailto:${company.email}`}><Mail size={20} aria-hidden="true" />{company.email}</a>
          <a href={mapLink(address)}><MapPin size={20} aria-hidden="true" />{address}<ArrowUpRight className="map-arrow" size={16} aria-hidden="true" /></a>
        </address>
      </div>
    </section>
  );
}
