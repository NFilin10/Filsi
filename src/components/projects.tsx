import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { mapLink } from "../content/company";

const projects = [
  { name: "Kakumäe sadam", category: "Sadam", address: "Nooda tee 8, Tallinn", dates: "2019", image: "kakumae-sadam", alt: "Õhuvaade Kakumäe sadamale ja jahisildadele" },
  { name: "Module Tech", category: "Tootmishoone", address: "Loovälja tee 9, Harjumaa", dates: "2019, 2021", image: "module-tech", alt: "Module Techi tootmishoone Loovälja teel" },
  { name: "Favor", category: "Tootmishoone", address: "Loovälja tee 11, Harjumaa", dates: "2023", image: "favor", alt: "Favori tootmishoone õhtuse taeva taustal" },
  { name: "Eesti Traat", category: "Tööstusobjekt", address: "Lõuna tee 10, Maardu", dates: "2018", image: "eesti-traat", alt: "Eesti Traadi tööstushoone esikülg" },
  { name: "Lao- ja büroohoone", category: "Ärihoone", address: "Kesk tee 2 / Ringi tee 13", dates: "2022", image: "r13", alt: "Lao- ja büroohoone fassaad laadimisustega", mapQuery: "59.352162, 24.887909" },
];

function ProjectCards({ items }: { items: typeof projects }) {
  return (
    <ul className="project-grid" role="list">
      {items.map(({ name, category, address, dates, image, alt, mapQuery }) => (
        <li className="project-card" key={name}>
          <div className="project-image">
            <Image
              src={`/media/projects/${image}.webp`}
              alt={alt}
              fill
              sizes="(max-width: 639px) 90vw, (max-width: 879px) 44vw, (max-width: 1440px) 30vw, 410px"
            />
          </div>
          <div className="project-card-copy">
            <div className="project-card-meta"><span>{category}</span><span>{dates}</span></div>
            <h3>{name}</h3>
            <p className="project-address">{address}</p>
            <a className="text-link" href={mapLink(mapQuery ?? address)} aria-label={`${name} kaardil`}>
              Kaardil <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Projects() {
  return (
    <section className="project-section" id="projektid" tabIndex={-1} aria-labelledby="projects-title">
      <div className="site-width section-space">
        <div className="section-intro">
          <div>
            <p className="eyebrow">Tehtud tööd</p>
            <h2 id="projects-title">Suuremad projektid</h2>
          </div>
          <p>Sadama- ja tööstusobjektid Tallinnas ja Harjumaal, kus Filsi on teinud elektritöid.</p>
        </div>
        <ProjectCards items={projects.slice(0, 3)} />
        <details className="projects-disclosure">
          <summary className="button button-secondary">
            <span className="projects-show">Vaata kõiki projekte</span>
            <span className="projects-hide">Näita vähem</span>
            <ArrowDown size={17} aria-hidden="true" />
          </summary>
          <ProjectCards items={projects.slice(3)} />
        </details>
      </div>
    </section>
  );
}
