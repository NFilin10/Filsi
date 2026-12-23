"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type {WebsitePhoto} from "@/sanity/lib/image";

export function HeroVideo({poster}: {poster?: WebsitePhoto}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const autoplay = () => {
      if (motion.matches || connection?.saveData) return;
      video.src = window.matchMedia("(max-width: 767px)").matches
        ? "/media/hero-mobile.mp4"
        : "/media/hero_v2_motion.mp4";
      void video.play().catch(() => {
        // If autoplay is blocked, the poster remains visible.
      });
    };
    const updateMotion = () => {
      if (motion.matches) video.pause();
    };

    if (document.readyState === "complete") autoplay();
    else window.addEventListener("load", autoplay, { once: true });
    motion.addEventListener("change", updateMotion);
    return () => {
      window.removeEventListener("load", autoplay);
      motion.removeEventListener("change", updateMotion);
    };
  }, []);

  return (
    <div className="hero-media">
      <Image className="hero-visual" src={poster?.src ?? "/media/hero-poster.webp"} alt={poster?.alt ?? ""} fill sizes="100vw" preload />
      <video
        className="hero-visual hero-video"
        data-ready={ready}
        ref={videoRef}
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        onPlaying={() => setReady(true)}
        onError={() => setReady(false)}
      />
    </div>
  );
}
