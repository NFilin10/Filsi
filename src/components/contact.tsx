import { ArrowDownRight, ArrowUpRight, Mail, MapPin, Phone, Plus } from "lucide-react";
import { company, mapLink } from "../content/company";

const questions = [
  {
    question: "Kas Filsi teeb ka projekteerimist?",
    answer: "Jah. Saame koostada elektripaigaldise projekti ja teha ka ehitustööd. Kui projekt on juba olemas, saatke joonised koos päringuga.",
  },
  {
    question: "Kas hooldate olemasolevaid elektripaigaldisi?",
    answer: "Hooldame hoonete elektripaigaldisi, välisvõrke ja raudtee kontaktvõrke. Teeme ka remonti ja kõrvaldame rikkeid.",
  },
  {
    question: "Mida kirjutada hinnapäringusse?",
    answer: "Lisage objekti aadress, soovitud tööd, eeldatav ajakava ja oma kontaktandmed. Kui teil on projekt või joonised, pange need kirjaga kaasa.",
  },
];

export function Contact() {
  const address = `${company.street}, ${company.postcode} ${company.city}`;

  return (
    <>
      <section className="faq-section" aria-labelledby="faq-title">
        <div className="site-width faq-layout">
          <h2 id="faq-title">Enne päringu saatmist</h2>
          <div className="faq-list">
            {questions.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}<Plus size={20} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="contact-section" id="kontakt" aria-labelledby="contact-title">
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
            <a href={mapLink(address)}><MapPin size={20} aria-hidden="true" />{address}<ArrowDownRight className="map-arrow" size={16} aria-hidden="true" /></a>
          </address>
        </div>
      </section>
    </>
  );
}
