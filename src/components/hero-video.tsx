"use client";

import { Pause, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

function playVideo(video: HTMLVideoElement) {
  if (!video.hasAttribute("src")) {
    video.src = window.matchMedia("(max-width: 767px)").matches
      ? "/media/hero-mobile.mp4"
      : "/media/hero_v2_motion.mp4";
  }
  void video.play().catch(() => {
    // Playback may require a user gesture. The poster stays visible.
  });
}

export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const autoplay = () => {
      if (!motion.matches && !connection?.saveData) playVideo(video);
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
      <Image className="hero-visual" src="/media/hero-poster.webp" alt="" fill sizes="100vw" preload />
      <video
        className="hero-visual hero-video"
        data-ready={ready && !failed}
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        onPlaying={() => { setReady(true); setPlaying(true); }}
        onPause={() => setPlaying(false)}
        onError={() => { setPlaying(false); setFailed(true); }}
      />
      {!failed && (
        <button
          type="button"
          className="icon-button video-button"
          aria-label={playing ? "Peata taustavideo" : "Esita taustavideo"}
          onClick={() => {
            const video = videoRef.current;
            if (!video) return;
            if (video.paused) playVideo(video);
            else video.pause();
          }}
        >
          {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
