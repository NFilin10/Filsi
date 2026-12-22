export const excavation = {
  path: "/teenused/kaevetood",
  title: "Kaevetööd",
  intro: "Kaevame elektri- ja sidekaablite jaoks kraave, paigaldame kaitsetorud ja kaablid ning taastame pärast tööd pinnase. Kasutame oma ekskavaatoreid ja laadureid.",
  works: [
    {
      title: "Trassi märkimine",
      text: "Vaatame koos tellijaga üle, kust kaabel peab algama ja kuhu jõudma. Enne kaevamist täpsustame olemasolevate torude ja kaablite asukohad ning märgime trassi maastikul.",
    },
    {
      title: "Kaablikraavi kaevamine",
      text: "Valime masina selle järgi, kui palju on trassi kõrval tööruumi. Kui kraav läbib õue või sissesõiduteed, lepime enne töö algust kokku, kuidas pääseb kaevamise ajal majani ja kuhu saame pinnase tõsta.",
    },
    {
      title: "Kaitsetorude ja kaablite paigaldus",
      text: "Valmistame ette kaeviku põhja ja paigaldame projekti järgi kaitsetorud ning elektri- või sidekaablid. Eriti tähelepanelikult vaatame üle kohad, kus trass ristub teiste võrkudega või kaabel siseneb hoonesse.",
    },
    {
      title: "Tagasitäide ja taastamine",
      text: "Pärast paigaldust täidame kaeviku ja tihendame pinnase kihtide kaupa. Taastamistööde ulatuse lepime kokku juba pakkumist tehes. Mururiba, kruusatee ja sillutatud hoov vajavad igaüks erinevat ettevalmistust.",
    },
  ],
  expertise: {
    title: "Kas ekskavaator mahub hoovi?",
    text: "Kitsas värav või maja ja aia vahele jääv käik võib määrata, millise masinaga tööle pääseme. Sellistes kohtades kasutame näiteks Yanmar ViO23 või Bobcat E16 miniekskavaatorit.",
    detail: "Kui saadate meile foto väravast ja märgite läbipääsu kõige kitsama koha laiuse, saame juba enne kohalesõitu hinnata, milline tehnika sobib. Abiks on ka pilt kohast, kuhu kaabel peab jõudma.",
  },
  inquiry: "Kirjutage, kus objekt asub, kui pikk on kavandatav trass ja milline pinnakate jääb selle teele. Võimalusel lisage foto või plaan, millele olete märkinud trassi alguse ja lõpu.",
  scene: {
    animation: "excavation",
    model: "/media/services/excavation.glb",
    preview: "/media/services/excavation-preview.webp",
  },
  socialImage: {
    url: "/media/services/excavation-preview.webp",
    alt: "Roomikekskavaator kaablikraavi ja kaitsetorude juures",
  },
} as const;
