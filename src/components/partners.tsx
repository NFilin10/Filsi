"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const partners = [
  { name: "Eesti Raudtee", image: "eesti-raudtee.png", width: 263, height: 42 },
  { name: "Harju Elekter", image: "harju-elekter.png", width: 118, height: 119 },
  { name: "Maru", image: "maru.png", width: 219, height: 240 },
  { name: "Esvika", image: "esvika.png", width: 272, height: 38 },
  { name: "W.E.G. Eesti", image: "weg.webp", width: 233, height: 29 },
  { name: "LW", image: "lw.webp", width: 95, height: 158 },
  { name: "Onninen", image: "onninen.webp", width: 241, height: 43 },
  { name: "Lucidus", image: "lucidus.webp", width: 240, height: 240 },
  { name: "ESB", image: "esb.webp", width: 320, height: 133 },
  { name: "Stokker", image: "stokker.webp", width: 215, height: 240 },
  { name: "Melker Baltik", image: "melker.webp", width: 284, height: 30 },
  { name: "Combicon", image: "combicon.webp", width: 320, height: 70 },
];

export function Partners() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateControls = () => {
      setAtStart(track.scrollLeft <= 1);
      setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 1);
    };

    const observer = new ResizeObserver(updateControls);
    observer.observe(track);
    track.addEventListener("scroll", updateControls, { passive: true });
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", updateControls);
    };
  }, []);

  function scrollPartners(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track || (direction < 0 ? atStart : atEnd)) return;
    track.scrollBy({ left: direction * track.clientWidth });
  }

  return (
    <section className="site-width partners" aria-labelledby="partners-title">
      <div className="partner-heading">
        <h2 id="partners-title">Koostööpartnerid</h2>
        <div className="partner-controls" role="group" aria-label="Partnerite sirvimine">
          <button type="button" className="icon-button" aria-label="Eelmised partnerid" aria-controls="partners-track" aria-disabled={atStart} onClick={() => scrollPartners(-1)}>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="icon-button" aria-label="Järgmised partnerid" aria-controls="partners-track" aria-disabled={atEnd} onClick={() => scrollPartners(1)}>
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="partner-track" id="partners-track" role="region" aria-label="Partnerite logod" tabIndex={0} ref={trackRef}>
        <ul className="partner-grid" role="list">
          {partners.map(({ name, image, width, height }) => (
            <li key={name}>
              <Image src={`/media/partners/${image}`} alt={name} width={width} height={height} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
