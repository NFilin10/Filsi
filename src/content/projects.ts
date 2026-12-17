export type Project = {
  name: string;
  category: string;
  address: string;
  dates: string;
  image: string;
  alt: string;
  coordinates: [number, number];
};

export const projects: Project[] = [
  {
    name: "Kakumäe sadam",
    category: "Sadam",
    address: "Nooda tee 8, Tallinn",
    dates: "2019",
    image: "kakumae-sadam",
    alt: "Õhuvaade Kakumäe sadamale ja jahisildadele",
    coordinates: [59.45047898716102, 24.602906514467623],
  },
  {
    name: "Module Tech",
    category: "Tootmishoone",
    address: "Loovälja tee 9, Harjumaa",
    dates: "2019, 2021",
    image: "module-tech",
    alt: "Module Techi tootmishoone Loovälja teel",
    coordinates: [59.446804506266645, 24.943789984457965],
  },
  {
    name: "Favor",
    category: "Tootmishoone",
    address: "Loovälja tee 11, Harjumaa",
    dates: "2023",
    image: "favor",
    alt: "Favori tootmishoone õhtuse taeva taustal",
    coordinates: [59.44687181380816, 24.94435881144405],
  },
  {
    name: "Eesti Traat",
    category: "Tööstusobjekt",
    address: "Lõuna tee 10, Maardu",
    dates: "2018",
    image: "eesti-traat",
    alt: "Eesti Traadi tööstushoone esikülg",
    coordinates: [59.424281340044885, 24.95524521329249],
  },
  {
    name: "Lao- ja büroohoone",
    category: "Ärihoone",
    address: "Kesk tee 2 / Ringi tee 13",
    dates: "2022",
    image: "r13",
    alt: "Lao- ja büroohoone fassaad laadimisustega",
    coordinates: [59.3521623611344, 24.88790910107856],
  },
];
