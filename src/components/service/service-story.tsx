"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import type { AnimationName } from "./scene/renderer";
import styles from "./service.module.css";

export type ServiceScene = {
  animation: AnimationName;
  model: string;
  preview: string;
  photo: string;
  alt: string;
};

export function ServiceStory({ scene, children }: { scene: ServiceScene; children: ReactNode }) {
  const story = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = story.current!;
    const surface = canvas.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if (device.connection?.saveData || (device.deviceMemory ?? 8) <= 2 || device.hardwareConcurrency <= 2) return;

    let controller: AbortController | undefined;
    function stop() {
      controller?.abort();
      delete section.dataset.live;
    }
    async function start() {
      stop();
      if (motion.matches || !surface.getContext("webgl2", { alpha: true, antialias: true })) return;
      controller = new AbortController();
      const { signal } = controller;
      try {
        const [{ createScene }, { gsap }, { ScrollTrigger }] = await Promise.all([
          import("./scene/renderer"), import("gsap"), import("gsap/ScrollTrigger"),
        ]);
        if (signal.aborted) return;
        const render = await createScene(surface, scene.model, scene.animation, signal);
        if (!render || signal.aborted) return;
        gsap.registerPlugin(ScrollTrigger);
        section.dataset.live = "true";
        const frame = { progress: 0 };
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: () => "top " + getComputedStyle(stage.current!).top,
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        timeline.to(frame, { progress: 1, duration: 1, ease: "none", onUpdate: () => render(frame.progress) }, 0)
          .to(content.current, { opacity: 0, duration: .05, ease: "sine.inOut" }, .89)
          .to(surface.parentElement, { opacity: 0, duration: .1, ease: "sine.inOut" }, .9)
          .fromTo(photo.current, { opacity: 0, scale: .94 }, { opacity: 1, scale: 1, duration: .1, ease: "sine.inOut" }, .9);
        signal.addEventListener("abort", () => {
          timeline.scrollTrigger?.kill();
          timeline.revert();
        }, { once: true });
        timeline.scrollTrigger?.refresh();
      } catch {
        if (!signal.aborted) stop();
      }
    }
    surface.addEventListener("webglcontextlost", stop);
    motion.addEventListener("change", start);
    start();
    return () => {
      motion.removeEventListener("change", start);
      surface.removeEventListener("webglcontextlost", stop);
      stop();
    };
  }, [scene]);

  return (
    <div className={styles.story} ref={story}>
      <div className={styles.stage} ref={stage} aria-hidden="true">
        <div className={styles.scene}>
          <Image src={scene.preview} alt="" fill unoptimized preload />
          <canvas ref={canvas} />
        </div>
      </div>
      <div ref={content} className={`site-width ${styles.content}`}>{children}</div>
      <div className={styles.photo} ref={photo}>
        <Image src={scene.photo} alt={scene.alt} width={846} height={634} loading="eager" unoptimized />
      </div>
    </div>
  );
}
