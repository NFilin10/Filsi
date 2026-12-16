export const company = {
  name: "Filsi OÜ",
  founded: 1997,
  registryCode: "10326381",
  email: "filsi@filsi.ee",
  phone: "+372 501 2509",
  phoneLink: "tel:+3725012509",
  street: "Suur-Männiku tn 8",
  city: "Tallinn",
  postcode: "11216",
};

export const aboutPath = "/meist";

export const navigation = [
  { href: "/#teenused", label: "Teenused" },
  { href: "/#projektid", label: "Projektid" },
  { href: aboutPath, label: "Ettevõttest" },
  { href: "#kontakt", label: "Kontakt" },
];

export function mapLink(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
