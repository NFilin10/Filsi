# Filsi OÜ veebileht

Eestikeelne avaleht ja ettevõtte leht. Arendus eeldab Node.js 20.9 või uuemat versiooni.

```sh
npm ci
npm run dev
```

Ava [localhost:3000](http://localhost:3000). Enne muudatuste avaldamist käivita `npm run lint`, `npm run typecheck` ja `npm run build`.

Avaliku lehe vaikimisi aadress on `https://www.filsi.ee/`. Teise domeeni korral määra enne ehitamist `SITE_URL` koos protokolliga. Sama aadressi kasutavad kanooniline URL, jagamise metaandmed, saidikaart ja struktureeritud andmed.

ET on avalehe keel. EN ja RU nupud annavad keele valimisel teada, et tõlked pole veel saadaval. Hinnapäring avab e-posti rakenduse.

Teenusepildid ja ettevõtte lehe avapilt on genereeritud illustratsioonid. Projektifotod pärinevad Filsi seniselt veebilehelt. Avalehe video pärineb projekti lähtematerjalidest. Filsi ja koostööpartnerite logod ning portfoolio andmed pärinevad seniselt veebilehelt.

## UI komponendid

Lehed asuvad kaustas `src/app`, üldstiilid failis `src/app/globals.css` ja korduskasutatavad UI komponendid kaustas `src/components/ui`. Alias `@/components/ui` osutab samasse kausta, mida shadcn/ui kasutab komponentide paigutamiseks. Lisastiilid asuvad komponendi kõrval CSS-moodulis.

Tailwind CSS 4 ja TypeScript paigaldatakse käsuga `npm ci`. Kui on vaja lisada komponente shadcn CLI kaudu, käivita `npx shadcn@latest init` ning kasuta Tailwindi CSS-failina `src/app/globals.css` ja UI aliasena `@/components/ui`. [shadcn/ui seadistus](https://ui.shadcn.com/docs/components-json)

Ettevõtte lehe ajajoon asub failis `src/components/ui/timeline.tsx` ja lähtub [Hyperiux Vault Product Timeline’ist](https://21st.dev/@hyperiux/components/timeline). Peatükkide menüüst saab liikuda otse valitud teemani. Suurel ekraanil liigutab kerimine ajajoont külgsuunas. Kitsal ekraanil ja vähendatud liikumise eelistuse korral kuvatakse ajajoon vertikaalselt. Illustreeriv elektriliinide foto on [Jan Huberilt Unsplashis](https://unsplash.com/photos/a-black-and-white-photo-of-power-lines-and-clouds-CMY3qyuzXAg).
