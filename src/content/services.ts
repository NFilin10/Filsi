import { construction } from "./construction";
import { maintenance } from "./maintenance";
import { interior } from "./interior";
import { excavation } from "./excavation";
import { design } from "./design";
import { substation } from "./substation";
import { powerLines } from "./power-lines";
import { contactNetwork } from "./contact-network";

export const mainServices = [
  {
    title: powerLines.title,
    href: powerLines.path,
    image: "/media/power-lines.webp",
    alt: "Elektriliini mastid metsa servas",
    description: "Paigaldame õhu- ja maakaableid, maste ja poste. Remondime ja hooldame ka olemasolevaid välisvõrke.",
  },
  {
    title: "Raudtee kontaktvõrgu ehitus",
    href: contactNetwork.path,
    image: "/media/railway-lines.webp",
    alt: "Raudtee kohale paigaldatud kontaktliinid",
    description: "Ehitame elektriraudtee kontaktliine ning teeme olemasoleva kontaktvõrgu remondi- ja hooldustöid.",
  },
  {
    title: substation.title,
    href: substation.path,
    image: "/media/substation.webp",
    alt: "Trafo ja isolaatorid välialajaamas",
    description: "Rajame alajaamu, ühendame kaablid ning seadistame ja katsetame paigaldatud seadmeid.",
  },
];

export const otherServices = [
  { title: interior.title, href: interior.path, description: "Paigaldame hoonetesse juhtmestikku, valgusteid, pistikupesi ja lüliteid." },
  { title: design.title, href: design.path, description: "Kavandame elektripaigaldisi ning koostame tehnilised joonised ja dokumentatsiooni." },
  { title: maintenance.title, href: maintenance.path, description: "Jälgime elektripaigaldiste seisukorda, hooldame seadmeid ja kõrvaldame rikkeid." },
  { title: excavation.title, href: excavation.path, description: "Kaevame kaablikraave, paigaldame kaitsetorusid ja taastame kaevetööde järel pinnase." },
  { title: construction.title, href: construction.path, description: "Valmistame ette seadmete paigalduskohad ja rajame kaabliteed." },
];
