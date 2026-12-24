"use client";

import { useEffect } from "react";
import type Lenis from "lenis";

export function SmoothScroll() {
  useEffect(() => {
    const preference = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let scroller: Lenis | undefined;
    let active = true;

    async function update() {
      if (!preference.matches) {
        scroller?.destroy();
        scroller = undefined;
        return;
      }

      const library = await import("lenis").catch(() => undefined);
      if (!library || !active || !preference.matches || scroller) return;

      scroller = new library.default({
        autoRaf: true,
        lerp: 0.18,
        syncTouch: false,
        stopInertiaOnNavigate: true,
        prevent: (element) => element.matches(".leaflet-container, .partner-track, .header-panel[data-open='true'], textarea"),
      });
    }

    function resetBeforeAnchor(event: MouseEvent) {
      if (!scroller || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (link?.hash && link.origin === location.origin && link.pathname === location.pathname) {
        scroller.reset();
      }
    }

    void update();
    preference.addEventListener("change", update);
    document.addEventListener("click", resetBeforeAnchor, true);
    return () => {
      active = false;
      preference.removeEventListener("change", update);
      document.removeEventListener("click", resetBeforeAnchor, true);
      scroller?.destroy();
    };
  }, []);

  return null;
}
