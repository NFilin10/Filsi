import Image from "next/image";
import { company } from "../content/company";

const partners = [
  { name: "Eesti Raudtee", image: "eesti-raudtee.png", width: 263, height: 42 },
  { name: "Harju Elekter", image: "harju-elekter.png", width: 118, height: 119 },
  { name: "Maru", image: "maru.png", width: 219, height: 240 },
  { name: "Esvika", image: "esvika.png", width: 272, height: 38 },
];

export function About() {
  return (
    <section className="site-width section-space" id="ettevottest" tabIndex={-1} aria-labelledby="about-title">
      <div className="about-layout">
        <div className="about-copy">
          <p className="eyebrow">Ettevõttest</p>
          <h2 id="about-title">Oma meeskond ja ehitustehnika</h2>
          <p>Filsi OÜ on {company.founded}. aastal asutatud elektriehitusettevõte Tallinnas. Töötame üle Eesti nii uutel objektidel kui ka olemasolevate elektripaigaldistega.</p>
          <p>Kaablitrasside rajamiseks ja kaevetöödeks kasutame oma tehnikat. Meie masinapargis on JCB ja Yanmari ekskavaatorid ning Bobcati laadurid.</p>
        </div>
        <figure>
          <div className="about-image">
            <Image
              src="/media/excavation.webp"
              alt="Roomikekskavaator ja kaablikaitsetorud ehitusplatsil"
              fill
              sizes="(max-width: 767px) 90vw, (max-width: 1440px) 46vw, 650px"
            />
          </div>
          <figcaption className="media-note">Illustratsioon kaablitrassi ehitusest</figcaption>
        </figure>
      </div>
      <div className="partners">
        <h3>Koostööpartnerid</h3>
        <ul className="partner-grid" role="list">
          {partners.map(({ name, image, width, height }) => (
            <li key={name}>
              <Image src={`/media/partners/${image}`} alt={name} width={width} height={height} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
