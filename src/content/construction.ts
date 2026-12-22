export const construction = {
  path: "/teenused/ehitustood",
  title: "Ehitustööd",
  intro: "Teeme elektripaigaldiste rajamiseks vajalikke üldehitustöid. Ehitame seadmetele alused, paigaldame kaablirennid ja tõstame kilbid oma kohale.",
  works: [
    {
      title: "Töökoha ettevalmistus",
      text: "Võrdleme projekti kohapealsete mõõtudega. Enne suurema kilbi saabumist käime läbi kogu tee mahalaadimisplatsilt kilbiruumi ning mõõdame üle ukseavad ja kitsad pöördekohad.",
    },
    {
      title: "Seadmete alused ja kinnitused",
      text: "Valmistame projekti järgi ette seadmete alused ja kinnituskohad. Enne paigaldust kontrollime, kas kaablite jaoks jäetud avad jäävad seadme sisenditega kohakuti.",
    },
    {
      title: "Kaabliteed ja läbiviigud",
      text: "Paigaldame kaabliredelid, rennid ja kaitsetorud. Seal, kus kaablitee ristub ventilatsioonitoru või muu tehnosüsteemiga, lepime lahenduse kokku teiste ehitajatega.",
    },
    {
      title: "Paigaldus ja viimistlus",
      text: "Kinnitame seadmed oma kohale ja veame kaablid ühenduskohtadeni. Pärast paigaldust sulgeme läbiviigud ja taastame töö käigus avatud pinnad kokkulepitud ulatuses.",
    },
  ],
  expertise: {
    title: "Kuidas mahub suur elektrikilp hoonesse?",
    text: "Kilp mahub oma kohale kenasti ära, aga koridori käänakus võib mõni sentimeeter puudu jääda. Ka ukseava võib pärast lengi paigaldamist osutuda kitsamaks, kui algsel joonisel paistis.",
    detail: "Uusehitises saame suurema seadme kohale tuua enne vaheseina sulgemist. Olemasolevas hoones uurime koos tarnijaga, kas kilbi saab tuua sisse sektsioonide kaupa ja kohapeal kokku panna.",
  },
  inquiry: "Kirjutage, kus objekt asub, kui kaugel on ehitus ja millised tööd on veel teha. Kui seade on juba välja valitud, lisage võimalusel selle mõõdud ja paigaldusjoonis.",
  scene: {
    animation: "construction",
    model: "/media/services/construction.glb",
    preview: "/media/services/construction-preview.webp",
  },
  socialImage: {
    url: "/media/services/construction-preview.webp",
    alt: "Sildkraana tõstab jaotuskilbi sektsiooni tööstushoones ettevalmistatud alusele",
  },
} as const;
