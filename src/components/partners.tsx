"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import {useTranslations} from "next-intl";
import { useEffect, useRef, useState } from "react";

import type {WebsitePhoto} from "@/sanity/lib/image";

export function Partners({heading, partners}: {
  heading?: string;
  partners: Array<{id: string; name?: string | null; photo: WebsitePhoto}>;
}) {
  const t = useTranslations("partners");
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
        <h2 id="partners-title">{heading}</h2>
        <div className="partner-controls" role="group" aria-label={t("controls")}>
          <button type="button" className="icon-button" aria-label={t("previous")} aria-controls="partners-track" aria-disabled={atStart} onClick={() => scrollPartners(-1)}>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="icon-button" aria-label={t("next")} aria-controls="partners-track" aria-disabled={atEnd} onClick={() => scrollPartners(1)}>
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="partner-track" id="partners-track" role="region" aria-label={t("logos")} tabIndex={0} ref={trackRef}>
        <ul className="partner-grid" role="list">
          {partners.map(({ id, name, photo }) => (
            <li key={id}>
              <Image src={photo.src} alt={photo.alt || name || ""} width={photo.width} height={photo.height} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
