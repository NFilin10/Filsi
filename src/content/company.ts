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

export const navigation = [
  { id: "teenused", label: "Teenused" },
  { id: "projektid", label: "Projektid" },
  { id: "ettevottest", label: "Ettevõttest" },
  { id: "kontakt", label: "Kontakt" },
];

export function mapLink(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
