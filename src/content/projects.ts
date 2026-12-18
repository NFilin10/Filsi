import { projectsPath } from "./company";

export type Project = {
  slug: string;
  name: string;
  category: string;
  address: string;
  description: string;
  completed: string[];
  alt: string;
  coordinates: [number, number];
};

export const projects: Project[] = [
  {
    slug: "kakumae-sadam",
    name: "Kakumäe sadam",
    category: "Sadam",
    address: "Nooda tee 8, Tallinn",
    description: "Filsi tegi elektritöid Haven Kakumäe jahisadamas Tallinnas. Sadam asub Kakumäe poolsaarel Kopli lahe läänekaldal.",
    completed: ["2019-06"],
    alt: "Õhuvaade Kakumäe sadamale ja jahisildadele",
    coordinates: [59.45047898716102, 24.602906514467623],
  },
  {
    slug: "module-tech",
    name: "Module Tech",
    category: "Tootmishoone",
    address: "Loovälja tee 9, Liivamäe",
    description: "Filsi tegi Liivamäel elektritöid Module Techi tehases, kus valmistatakse hoonemooduleid. Tööd valmisid 2019. ja 2021. aastal.",
    completed: ["2019-10", "2021-03"],
    alt: "Module Techi tootmishoone Loovälja teel",
    coordinates: [59.446804506266645, 24.943789984457965],
  },
  {
    slug: "favor",
    name: "Favor",
    category: "Tootmishoone",
    address: "Loovälja tee 11, Liivamäe",
    description: "Filsi tegi elektritöid Favori tootmishoones Liivamäel. Loovälja tee 11 hoones tegeleb Favor metallitöötlusega.",
    completed: ["2023-05"],
    alt: "Favori tootmishoone õhtuse taeva taustal",
    coordinates: [59.44687181380816, 24.94435881144405],
  },
  {
    slug: "eesti-traat",
    name: "Eesti Traat",
    category: "Tööstusobjekt",
    address: "Lõuna tee 10, Loo",
    description: "Filsi tegi elektritöid Eesti Traadi uue tootmishoone ehitusel Lool. Hoones on tootmis- ja laoruumid ning ettevõtte büroo.",
    completed: ["2018-06"],
    alt: "Eesti Traadi tööstushoone esikülg",
    coordinates: [59.424281340044885, 24.95524521329249],
  },
  {
    slug: "r13",
    name: "Lao- ja büroohoone",
    category: "Ärihoone",
    address: "Kesk tee 2 / Ringi tee 13, Jüri",
    description: "Filsi tegi elektritöid Jüris asuvas lao- ja büroohoones. Hoone kinnistule pääseb nii Kesk teelt kui ka Ringi teelt.",
    completed: ["2022-09"],
    alt: "Lao- ja büroohoone fassaad laadimisustega",
    coordinates: [59.3521623611344, 24.88790910107856],
  },
];

export function projectPath(slug: string) {
  return `${projectsPath}/${slug}`;
}

export function projectImagePath(slug: string) {
  return `/media/projects/${slug}.webp`;
}

export function projectYears(project: Project) {
  return [...new Set(project.completed.map((month) => month.slice(0, 4)))].join(", ");
}
