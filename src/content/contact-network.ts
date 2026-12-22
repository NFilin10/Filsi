export const contactNetwork = {
  path: "/teenused/kontaktvorgu-ehitus",
  title: "Kontaktvõrgu ehitus",
  intro: "Ehitame elektriraudtee kontaktliine ja hooldame olemasolevat kontaktvõrku. Remondime nii üksikuid kinnitusi kui ka terveid liinilõike.",
  works: [
    {
      title: "Mastid ja kandekonstruktsioonid",
      text: "Uue liini ehitus algab mastide asukohtade märkimisest projekti järgi. Paigaldame mastid ning kinnitame neile konsoolid ja isolaatorid. Konsoolid hoiavad juhtmeid rööbastee kohal, isolaatorid eraldavad pingestatud osad mastist.",
    },
    {
      title: "Kontaktjuhtme paigaldus",
      text: "Paigaldame kandetrossi ja riputame selle külge kontaktjuhtme. Rong saab elektrit katusel oleva vooluvõtja kaudu, mis libiseb mööda juhet. Seepärast kontrollime juhtme kõrgust ja asendit rööbastee suhtes kogu liinilõigu ulatuses.",
    },
    {
      title: "Kontaktvõrgu hooldus",
      text: "Hoolduse käigus vaatame üle kontaktjuhtme kulumise, riputid, kinnitused ja isolaatorid. Kui mõni osa on lahti tulnud või kulunud, lepime tellijaga kokku, mida saab kohe parandada ja mille vahetuseks tuleb planeerida eraldi tööaeg.",
    },
    {
      title: "Kahjustatud liinilõigu remont",
      text: "Kui kontaktjuhe on paigast nihkunud, kontrollime ka kõrvalolevaid riputeid ja kinnituskohti. Vahetame kahjustatud osad, reguleerime juhtme asendit ning kontrollime üleminekut remonditud lõigult ülejäänud liinile.",
    },
  ],
  expertise: {
    title: "Kuidas töid planeerime",
    text: "Kasutusel oleval raudteel määrab tööde ajakava rongiliiklus. Lepime tellijaga kokku, millal ja kui pikaks ajaks pääseme liinile. Selle järgi jagame töö lõikudeks ning valmistame iga lõigu jaoks ette materjalid ja tehnika.",
    detail: "Kui projekt hõlmab ka kaablitrassi rajamist, teeme oma tehnikaga kaevetööd, paigaldame kaitsetorud ja kaablid ning taastame pinnase.",
  },
  inquiry: "Märkige päringusse raudteelõik, selle ligikaudne pikkus ja soovitud tööaeg. Uue liini puhul on abiks projekt või asendiplaan, remondi puhul kahjustuse kirjeldus ja fotod.",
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
