export const design = {
  path: "/teenused/projekteerimine",
  title: "Projekteerimine",
  intro: "Koostame elektriprojekte uutele ja ümberehitatavatele hoonetele ning välisvõrkudele. Plaanidel näitame, kuhu tulevad seadmed ja kuidas jõuab toide nendeni.",
  works: [
    {
      title: "Lähteandmed ja koormused",
      text: "Alustame sellest, kuidas hoonet kasutama hakatakse. Töökoja puhul küsime näiteks, kus hakkavad paiknema masinad, kui palju võimsust need vajavad ja millised neist töötavad korraga.",
    },
    {
      title: "Elektriplaanid",
      text: "Märgime plaanile kilpide, pistikupesade, valgustite ja lülitite asukohad. Võrdleme neid seadmete paigutuse ja mööbliplaaniga, et ühenduskohad jääksid pärast sisustamist ligipääsetavaks.",
    },
    {
      title: "Kaabliteed ja välisvõrgud",
      text: "Valime kaabliteede asukohad koos teiste tehnosüsteemide projekteerijatega. Õues arvestame trassi kavandamisel olemasolevate torustike, kaablite ja teedega ning märgime joonisele kaablite sisseviigud hoonesse.",
    },
    {
      title: "Kilbiskeemid ja dokumentatsioon",
      text: "Kilbiskeemilt näeb, millisest kilbist ja millise ahela kaudu saab seade toite. Koondame plaanid, skeemid ja seletuskirja ühte projekti, mille põhjal saab küsida ehituspakkumisi ja korraldada paigaldustöid.",
    },
  ],
  expertise: {
    title: "Kui olemasolev hoone saab uue otstarbe",
    text: "Kui laost saab tootmisruum, muutub sageli ka elektrivajadus. Enne uute liinide kavandamist vaatame üle olemasolevad kilbid, kaabliteed ja hoone liitumisvõimsuse.",
    detail: "Vanadel joonistel ei pruugi kõik vahepealsed muudatused kajastuda. Võrdleme plaane kohapealse olukorraga ja selgitame välja, milliseid paigaldisi saab edasi kasutada.",
  },
  inquiry: "Kirjutage, kus objekt asub ja mida plaanite ehitada või ümber teha. Kui teil on olemas korruseplaan, seadmete nimekiri või liitumistingimused, lisage need kirjale.",
  scene: {
    animation: "design",
    model: "/media/services/switchyard.glb",
    preview: "/media/services/switchyard-preview.webp",
  },
  socialImage: {
    url: "/media/services/switchyard-preview.webp",
    alt: "Välialajaama portaalide, trafode ja õhuliinide ruumiline joonis",
  },
} as const;
