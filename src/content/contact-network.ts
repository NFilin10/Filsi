export const contactNetwork = {
  path: "/teenused/kontaktvorgu-ehitus",
  title: "Kontaktvõrgu ehitus",
  intro: "Ehitame elektriraudtee kontaktvõrke, hooldame olemasolevaid liine ja remondime kahjustatud lõike.",
  works: [
    { title: "Kontaktliinide paigaldus", text: "Paigaldame raudtee kohale kontaktliini, mille kaudu saab rong vooluvõtja abil elektrit." },
    { title: "Hooldus", text: "Kontrollime kontaktjuhtme, isolaatorite ja kinnituste seisukorda. Lepime tellijaga kokku, millised osad vajavad vahetust." },
    { title: "Remont", text: "Vahetame kahjustatud liiniosad ja kinnitused ning seame kontaktjuhtme õigesse asendisse." },
  ],
  expertise: {
    title: "Tööd raudteel",
    text: "Töötaval raudteel sõltub tööde ajakava rongiliiklusest. Lepime tellijaga kokku, millal pääseme liinile ning millised tööd jõuame selle aja jooksul teha.",
    detail: "Kui kontaktvõrgu ehituseks on vaja rajada ka kaablitrass, saame kaevetööd ja kaablite paigalduse teha oma meeskonna ja tehnikaga.",
  },
  scene: {
    animation: "contactNetwork",
    model: "/media/services/railway.glb",
    preview: "/media/services/railway-preview.webp",
  },
  socialImage: {
    url: "/media/services/railway.jpg",
    alt: "Kontaktvõrgu mastid ja juhtmed raudtee kohal",
  },
} as const;
