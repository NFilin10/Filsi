export const powerLines = {
  path: "/teenused/valisvorkude-ehitus",
  title: "Välisvõrkude ehitus",
  intro: "Ehitame õhu- ja maakaabelliine, paigaldame maste ja poste ning hooldame ja remondime olemasolevaid elektrivõrke.",
  works: [
    {
      title: "Mastid ja postid",
      text: "Märgime projekti järgi maha liini kulgemise ja postide asukohad. Enne kaevamist selgitame välja, kus paiknevad olemasolevad kaablid ja torustikud. Valmistame ette alused, püstitame mastid ja paigaldame liini kinnitused.",
    },
    {
      title: "Õhuliinide ehitus",
      text: "Paigaldame mastidele isolaatorid ja kinnitusdetailid ning tõmbame juhtmed mastide vahele. Juhtmete kõrgust ja ripet kontrollime ka teede ja teiste liinidega ristumise kohtades.",
    },
    {
      title: "Maakaablite paigaldus",
      text: "Kaevame kaablikraavi ja valmistame ette kaabli aluse. Paigaldame kaablid ja projektis ette nähtud kaitsetorud. Enne kraavi täitmist märgistame trassi ning pärast tööde lõppu taastame pinnase.",
    },
    {
      title: "Hooldus ja remont",
      text: "Vaatame üle postid, juhtmed, isolaatorid ja kinnitused. Kui näiteks liinile langenud puu on kahjustanud üht liinivahet, kontrollime ka kõrvalolevaid poste ja kinnitusi. Lepime tellijaga kokku, millised osad vajavad vahetust.",
    },
  ],
  expertise: {
    title: "Kuidas töid planeerime",
    text: "Tööde mahtu mõjutab peale liini pikkuse ka see, kuidas trassile ligi pääseb. Avatud põllul saab kaevata suurema ekskavaatoriga. Hoonete vahel ja olemasolevate võrkude läheduses on sageli vaja väiksemat masinat või käsitsi kaevata.",
    detail: "Teeme kaeve- ja paigaldustööd oma meeskonna ja tehnikaga. Kui ühendamiseks on vaja elektrikatkestust, lepime selle aja tellijaga eelnevalt kokku.",
  },
  inquiry: "Kirjutage, kus objekt asub ja kui pikk on kavandatav liin. Võimalusel lisage projekt või märkige kaardile liini algus- ja lõpp-punkt. Remonditöö puhul on abiks foto kahjustusest.",
  scene: {
    animation: "powerLines",
    model: "/media/services/power-lines-v2.glb",
    preview: "/media/services/power-lines-v2-preview.webp",
  },
  socialImage: {
    url: "/media/power-lines.webp",
    alt: "Elektriliini mastid metsa servas",
  },
} as const;
