"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import type { AnimationName } from "./scene/renderer";
import styles from "./service.module.css";

export type ServiceScene = {
  animation: AnimationName;
  model: string;
  preview: string;
};

export function ServiceStory({ scene, children }: { scene: ServiceScene; children: ReactNode }) {
  const story = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = story.current!;
    const sceneStage = stage.current!;
    const surface = canvas.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if (device.connection?.saveData || (device.deviceMemory ?? 8) <= 2 || device.hardwareConcurrency <= 2) return;

    let controller: AbortController | undefined;
    let observer: IntersectionObserver | undefined;
    function stop() {
      observer?.disconnect();
      observer = undefined;
      controller?.abort();
      controller = undefined;
      delete section.dataset.live;
    }
    async function start() {
      if (controller || !surface.isConnected || motion.matches || !surface.getContext("webgl2", { alpha: true, antialias: true })) return;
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
        const layout = gsap.matchMedia();
        layout.add({ mobile: "(width < 900px)", desktop: "(min-width: 900px)" }, ({ conditions }) => {
          const mobile = conditions?.mobile;
          const trigger = ScrollTrigger.create({
            trigger: mobile ? sceneStage : section,
            start: mobile ? "top bottom" : () => "top " + getComputedStyle(sceneStage).top,
            end: mobile ? "bottom top" : "bottom bottom",
            onUpdate: (self) => render(self.progress),
            onRefresh: (self) => render(self.progress, true),
          });
          render(trigger.progress, true);
        });
        signal.addEventListener("abort", () => layout.revert(), { once: true });
      } catch {
        if (!signal.aborted) stop();
      }
    }
    function watch() {
      stop();
      if (motion.matches) return;
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer?.disconnect();
        void start();
      }, { rootMargin: "160px 0px" });
      observer.observe(sceneStage);
    }
    surface.addEventListener("webglcontextlost", stop);
    motion.addEventListener("change", watch);
    watch();
    return () => {
      motion.removeEventListener("change", watch);
      surface.removeEventListener("webglcontextlost", stop);
      stop();
    };
  }, [scene]);

  return (
    <div className={styles.story} ref={story}>
      <div className={styles.stage} ref={stage} aria-hidden="true">
        <div className={styles.scene} data-animation={scene.animation}>
          <Image src={scene.preview} alt="" fill unoptimized preload />
          <canvas ref={canvas} />
        </div>
      </div>
      <div className={`site-width ${styles.content}`}>{children}</div>
    </div>
  );
}
