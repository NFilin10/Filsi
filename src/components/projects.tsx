import { ArrowUpRight, Factory, Ship } from "lucide-react";
import { mapLink } from "../content/company";

const projects = [
  { name: "Kakumäe sadam", category: "Sadam", address: "Nooda tee 8, Tallinn", dates: ["2019"], icon: Ship },
  { name: "Module Tech", category: "Tootmishoone", address: "Loovälja tee 9, Harjumaa", dates: ["2019", "2021"], icon: Factory },
  { name: "Favor", category: "Tootmishoone", address: "Loovälja tee 11, Harjumaa", dates: ["2023"], icon: Factory },
  { name: "Eesti Traat", category: "Tööstusobjekt", address: "Lõuna tee 10, Maardu", dates: ["2018"], icon: Factory },
];

export function Projects() {
  return (
    <section className="project-section" id="projektid" tabIndex={-1} aria-labelledby="projects-title">
      <div className="site-width section-space project-layout">
        <div>
          <p className="eyebrow">Tehtud tööd</p>
          <h2 id="projects-title">Valitud projektid</h2>
          <p className="section-description mt-4">Sadama- ja tööstusobjektid Tallinnas ja Harjumaal, kus Filsi on teinud elektritöid.</p>
        </div>
        <ul className="project-list" role="list">
          {projects.map(({ name, category, address, dates, icon: Icon }) => (
            <li className="project-row" key={name}>
              <div className="project-icon"><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></div>
              <div>
                <p className="project-category">{category}</p>
                <h3>{name}</h3>
                <p className="project-address">{address}</p>
              </div>
              <div className="project-meta">
                <p aria-label={`Tööde lõpetamise aeg: ${dates.join(", ")}`}>{dates.join(" / ")}</p>
                <a className="text-link" href={mapLink(address)} aria-label={`${name} kaardil`}>
                  Kaardil <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
