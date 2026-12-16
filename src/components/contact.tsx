import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { company, mapLink } from "../content/company";

export function Contact() {
  const address = `${company.street}, ${company.postcode} ${company.city}`;

  return (
    <section className="contact-section" id="kontakt" tabIndex={-1} aria-labelledby="contact-title">
      <div className="site-width contact-layout">
        <div>
          <p className="eyebrow">Kontakt</p>
          <h2 id="contact-title">Räägime teie projektist</h2>
          <p>Kirjeldage, kus objekt asub, milliseid töid vajate ja millal soovite nendega alustada.</p>
          <a className="button button-primary" href={`mailto:${company.email}?subject=Hinnap%C3%A4ring`}>
            Saada hinnapäring <ArrowUpRight size={18} aria-hidden="true" />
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
