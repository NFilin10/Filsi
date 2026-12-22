export const substation = {
  path: "/teenused/alajaamade-ehitus",
  title: "Alajaamade ehitus",
  intro: "Ehitame alajaamu, ühendame kaablid ning seadistame ja katsetame seadmeid.",
  works: [
    {
      title: "Alajaama asukoht ja kaablitrassid",
      text: "Vaatame koos tellijaga üle, kuidas pääseb tehnikaga alajaama juurde ja kust tulevad kaablid. Kui objektile on vaja rajada uued kaablitrassid, teeme kaevetööd oma tehnikaga ning paigaldame kaitsetorud ja kaablid.",
    },
    {
      title: "Trafo ja jaotusseadmete paigaldus",
      text: "Trafo muudab võrgust tuleva pinge tarbijale sobivaks. Jaotusseadmetest liigub elekter edasi näiteks tootmishoone eri osadesse. Paigaldame seadmed projekti järgi ja ühendame need omavahel.",
    },
    {
      title: "Kaablite ühendamine ja märgistus",
      text: "Toome kaablid alajaama, valmistame ette kaabliotsad ja ühendame need jaotusseadmetega. Märgistame kaablid ja väljuvad liinid skeemi järgi, et hoolduse ajal oleks selge, milline liin millist hoonet või seadet toidab.",
    },
    {
      title: "Seadistamine ja katsetamine",
      text: "Enne kasutuselevõttu kontrollime ühendusi ja maandust, seadistame kaitseseadmed ning katsetame nende tööd. Kui katsetel ilmneb puudus, kõrvaldame selle ja kontrollime sama ahelat uuesti.",
    },
  ],
  expertise: {
    title: "Kuidas planeerime katkestusi",
    text: "Töötavas ettevõttes võib isegi lühike elektrikatkestus tähendada terve tootmisliini seiskumist. Seepärast selgitame koos tellijaga välja, millised seadmed sõltuvad samast toiteallikast ja millal saab need välja lülitada.",
    detail: "Kaablitrassid ja uued kaablid saame sageli ette valmistada juba enne katkestust. Nii jääb kokkulepitud ajaks vähem tööd ja tootmist saab täpsemalt planeerida.",
  },
  inquiry: "Märkige päringusse alajaama asukoht ja vajalik võimsus. Kui teil on olemas liitumistingimused, asendiplaan või elektriskeem, lisage need päringule.",
  scene: {
    animation: "substation",
    model: "/media/services/substation-v2.glb",
    preview: "/media/services/substation-v2-preview.webp",
  },
  socialImage: {
    url: "/media/substation.webp",
    alt: "Trafo ja isolaatorid välialajaamas",
  },
} as const;
