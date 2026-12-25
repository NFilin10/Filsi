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
  const { model, animation, preview } = scene;
  const story = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = story.current!;
    const sceneStage = stage.current!;
    const surface = canvas.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const usePreview = device.connection?.saveData || (device.deviceMemory ?? 8) <= 2 || device.hardwareConcurrency <= 2;

    let controller: AbortController | undefined;
    let observer: IntersectionObserver | undefined;
    function stop() {
      observer?.disconnect();
      observer = undefined;
      controller?.abort();
      controller = undefined;
      delete section.dataset.live;
    }
    function showPreview() {
      stop();
      section.dataset.fallback = "true";
    }
    async function start() {
      if (controller || !surface.isConnected) return;
      if (usePreview || motion.matches || !surface.getContext("webgl2", { alpha: true, antialias: true })) {
        showPreview();
        return;
      }
      controller = new AbortController();
      const { signal } = controller;
      try {
        const [{ createScene }, { gsap }, { ScrollTrigger }] = await Promise.all([
          import("./scene/renderer"), import("gsap"), import("gsap/ScrollTrigger"),
        ]);
        if (signal.aborted) return;
        const render = await createScene(surface, model, animation, signal);
        if (!render || signal.aborted) return;
        gsap.registerPlugin(ScrollTrigger);
        const layout = gsap.matchMedia();
        signal.addEventListener("abort", () => layout.revert(), { once: true });
        layout.add({ mobile: "(width < 900px)", desktop: "(min-width: 900px)" }, ({ conditions }) => {
          const mobile = conditions?.mobile;
          const trigger = ScrollTrigger.create({
            trigger: mobile ? sceneStage : section,
            start: mobile ? "clamp(top bottom)" : () => "top " + getComputedStyle(sceneStage).top,
            end: mobile ? "bottom top" : () => `+=${Math.max(240, section.offsetHeight - sceneStage.offsetHeight)}`,
            onUpdate: (self) => render(self.progress),
            onRefresh: (self) => render(self.progress, true),
          });
          render(trigger.progress, true);
          section.dataset.live = "true";
        });
      } catch {
        if (!signal.aborted) showPreview();
      }
    }
    function watch() {
      stop();
      if (usePreview || motion.matches) {
        showPreview();
        return;
      }
      delete section.dataset.fallback;
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer?.disconnect();
        void start();
      }, { rootMargin: "160px 0px" });
      observer.observe(sceneStage);
    }
    function recoverContext(event: Event) {
      event.preventDefault();
      showPreview();
    }
    surface.addEventListener("webglcontextlost", recoverContext);
    surface.addEventListener("webglcontextrestored", watch);
    motion.addEventListener("change", watch);
    watch();
    return () => {
      motion.removeEventListener("change", watch);
      surface.removeEventListener("webglcontextlost", recoverContext);
      surface.removeEventListener("webglcontextrestored", watch);
      stop();
      delete section.dataset.fallback;
    };
  }, [animation, model]);

  return (
    <div className={styles.story} ref={story}>
      <div className={styles.stage} ref={stage} aria-hidden="true">
        <div className={styles.scene} data-animation={animation}>
          <Image src={preview} alt="" fill unoptimized />
          <canvas key={model} ref={canvas} />
        </div>
      </div>
      <div className={`site-width ${styles.content}`}>{children}</div>
    </div>
  );
}
