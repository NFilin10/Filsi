export type Project = {
  name: string;
  category: string;
  address: string;
  dates: string;
  image: string;
  alt: string;
  mapQuery?: string;
};

export const projects: Project[] = [
  { name: "Kakumäe sadam", category: "Sadam", address: "Nooda tee 8, Tallinn", dates: "2019", image: "kakumae-sadam", alt: "Õhuvaade Kakumäe sadamale ja jahisildadele" },
  { name: "Module Tech", category: "Tootmishoone", address: "Loovälja tee 9, Harjumaa", dates: "2019, 2021", image: "module-tech", alt: "Module Techi tootmishoone Loovälja teel" },
  { name: "Favor", category: "Tootmishoone", address: "Loovälja tee 11, Harjumaa", dates: "2023", image: "favor", alt: "Favori tootmishoone õhtuse taeva taustal" },
  { name: "Eesti Traat", category: "Tööstusobjekt", address: "Lõuna tee 10, Maardu", dates: "2018", image: "eesti-traat", alt: "Eesti Traadi tööstushoone esikülg" },
  { name: "Lao- ja büroohoone", category: "Ärihoone", address: "Kesk tee 2 / Ringi tee 13", dates: "2022", image: "r13", alt: "Lao- ja büroohoone fassaad laadimisustega", mapQuery: "59.352162, 24.887909" },
];
