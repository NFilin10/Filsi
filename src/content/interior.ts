export const interior = {
  path: "/teenused/sisetood",
  title: "Sisetööd",
  intro: "Paigaldame hoonetesse elektrijuhtmestikku, valgusteid, pistikupesi ja lüliteid. Uuendame vanu elektripaigaldisi, otsime rikkeid ja teeme hooldustöid.",
  works: [
    {
      title: "Juhtmestiku paigaldus",
      text: "Vaatame plaanilt üle, kus hakkavad paiknema töökohad ja millised seadmed vajavad eraldi toidet. Veame kaablid jaotuskilbist tarbimiskohtadeni. Remondi puhul selgitame enne välja, millist osa vanast juhtmestikust saab edasi kasutada.",
    },
    {
      title: "Sisevalgustus",
      text: "Töölaua kohal on oluline, et valgus ei peegelduks kuvarilt. Laoruumis peavad ka alumised riiulid hästi näha olema. Selle järgi valime valgustite asukohad ja lepime kokku, milliseid valgusteid saab eraldi sisse lülitada.",
    },
    {
      title: "Pistikupesad ja lülitid",
      text: "Enne paigaldust kontrollime koos tellijaga üle mööbli asukohad ja uste avanemissuunad. Nii jääb lüliti ukse avamisel käeulatusse ja printeri saab ühendada nii, et pikendusjuhe ei jää käiguteele.",
    },
    {
      title: "Rikete otsing ja hooldus",
      text: "Kui kaitselüliti rakendub korduvalt või osa valgusteid kustub, uurime, millal ja milliste seadmete kasutamisel see juhtub. Kontrollime vastavat vooluahelat, leiame rikke põhjuse ja lepime kokku, mida parandada või välja vahetada.",
    },
  ],
  expertise: {
    title: "Kas kontor saab remondi ajal tööd jätkata?",
    text: "Sageli saab elektritööd jagada ruumide kaupa. Enne alustamist uurime, millised ruumid saavad toite samast vooluahelast. Mõnikord jäävad ühe kabineti remondi ajaks vooluta ka kõrvalruumi pistikupesad.",
    detail: "Kui server, läbipääsusüsteem või mõni muu seade peab kogu aeg töötama, andke sellest meile juba pakkumist küsides teada. Siis saame arvestada ajutise toite vajadusega ja leppida kokku, millal on võimalik elektrit välja lülitada.",
  },
  inquiry: "Kirjutage, kus hoone asub, millistes ruumides on tööd vaja teha ja kas ruumid on kasutuses. Abiks on ka lihtne joonis, kuhu olete märkinud uued töökohad, seadmed või valgustid.",
  scene: {
    animation: "interior",
    model: "/media/services/interior.glb",
    preview: "/media/services/interior-preview.webp",
  },
  socialImage: {
    url: "/media/services/interior-preview.webp",
    alt: "Kontoriruumi elektripaigaldis koos jaotuskilbi, kaablite, pistikupesade ja rippvalgustitega",
  },
} as const;
