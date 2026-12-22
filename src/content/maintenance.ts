export const maintenance = {
  path: "/teenused/kait-ja-hooldus",
  title: "Käit ja hooldus",
  intro: "Hooldame hoonete ja välisvõrkude elektripaigaldisi. Kontrollime seadmete seisukorda, selgitame välja rikete põhjused ja teeme vajalikud parandused.",
  works: [
    {
      title: "Elektripaigaldise ülevaatus",
      text: "Alustame ringkäigust koos inimesega, kes hoonet või tootmisliini iga päev kasutab. Vaatame üle kilbid, kaablid ja ühendused ning uurime, kus on varem tõrkeid ette tulnud.",
    },
    {
      title: "Hooldustööde kavandamine",
      text: "Lepime kokku, mida ja kui sageli kontrollida. Kui mõne seadme hoolduseks on vaja toide välja lülitada, ajastame töö võimaluse korral tootmispausile või ajale, mil hoone on suletud.",
    },
    {
      title: "Mõõtmised ja rikete otsing",
      text: "Vahel tekib häire ainult siis, kui mitu seadet korraga töötavad. Sellisel juhul mõõdame voolu just sel ajal, kui koormus on suur, ning võrdleme tulemusi tavapärase tööolukorraga.",
    },
    {
      title: "Remont ja järelkontroll",
      text: "Selgitame tellijale, mis vajab kohe parandamist ja mida saab teha järgmise hoolduse ajal. Pärast remonti kontrollime seadme tööd ning paneme kirja, mida tegime ja millised osad välja vahetasime.",
    },
  ],
  expertise: {
    title: "Miks kaob vool alati vahetuse alguses?",
    text: "Töökojas käivitatakse igal hommikul korraga kompressor ja ventilatsioon. Mõnel hommikul rakendub kaitselüliti. Kui elektrik jõuab kohale keskpäeval, töötavad mõlemad seadmed juba mitu tundi tõrgeteta.",
    detail: "Kui tõrge kordub, on meile abiks kellaaeg ja info selle kohta, millised seadmed parasjagu käivitati. Nii saame ülevaatuse ajastada vahetuse alguseks ja jälgida, mis käivitamise ajal vooluahelas toimub.",
  },
  inquiry: "Kirjutage, kus objekt asub ja millised seadmed vajavad hooldust. Kui soovite abi rikkega, kirjeldage, millal häire tekkis ja milliste ruumide või seadmete tööd see mõjutas.",
  scene: {
    animation: "maintenance",
    model: "/media/services/clamp-meter.glb",
    preview: "/media/services/clamp-meter-preview.webp",
  },
  socialImage: {
    url: "/media/services/clamp-meter-preview.webp",
    alt: "Digitaalsed voolutangid elektripaigaldise koormuse mõõtmiseks",
  },
} as const;
