export const company = {
  name: "Filsi OÜ",
  electricalWorkSince: 1997,
  foundedOn: "1992-01-21",
  registeredOn: "1997-11-18",
  registryUrl: "https://ariregister.rik.ee/est/company/10326381/Osa%C3%BChing-Filsi",
  registryCode: "10326381",
  email: "filsi@filsi.ee",
  phone: "+372 501 2509",
  phoneLink: "tel:+3725012509",
  street: "Suur-Männiku tn 8",
  city: "Tallinn",
  postcode: "11216",
};

export const servicesPath = "/teenused";
export const aboutPath = "/meist";
export const contactPath = "/kontakt";
export const projectsPath = "/projektid";
export const inquiryLink = `mailto:${company.email}?subject=Hinnap%C3%A4ring`;

export const navigation = [
  { href: servicesPath, label: "Teenused" },
  { href: projectsPath, label: "Projektid" },
  { href: aboutPath, label: "Ettevõttest" },
  { href: contactPath, label: "Kontakt" },
];

export function mapLink(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
