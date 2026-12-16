import Image from "next/image";

const partners = [
  { name: "Eesti Raudtee", image: "eesti-raudtee.png", width: 263, height: 42 },
  { name: "Harju Elekter", image: "harju-elekter.png", width: 118, height: 119 },
  { name: "Maru", image: "maru.png", width: 219, height: 240 },
  { name: "Esvika", image: "esvika.png", width: 272, height: 38 },
];

export function Partners() {
  return (
    <section className="site-width section-space partners" aria-labelledby="partners-title">
      <h2 id="partners-title">Koostööpartnerid</h2>
      <ul className="partner-grid" role="list">
        {partners.map(({ name, image, width, height }) => (
          <li key={name}>
            <Image src={`/media/partners/${image}`} alt={name} width={width} height={height} />
          </li>
        ))}
      </ul>
    </section>
  );
}
