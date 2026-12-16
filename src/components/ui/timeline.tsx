"use client";

// Adapted from the Hyperiux Vault Product Timeline (https://vault.hyperiux.com).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import styles from "./timeline.module.css";

export type TimelineItem = {
  year: string;
  dateTime: string;
  title: string;
  content: ReactNode;
};

type TimelineProps = {
  id: string;
  title: string;
  items: readonly [TimelineItem, ...TimelineItem[]];
  imageUrl: string;
  imageAlt: string;
  duration?: number;
};

export default function Timeline({ id, title, items, imageUrl, imageAlt, duration = .65 }: TimelineProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const current = items[activeIndex];

  useLayoutEffect(() => {
    const list = listRef.current;
    const line = lineRef.current;
    if (!list || !line) return;

    gsap.registerPlugin(ScrollTrigger);
    const entries = Array.from(list.querySelectorAll<HTMLLIElement>(":scope > li"));
    let offsets: number[] = [];

    function updateActive(trigger: ScrollTrigger) {
      const position = trigger.scroll() - trigger.start;
      let index = 0;
      for (const [entryIndex, offset] of offsets.entries()) {
        if (offset > position) break;
        index = entryIndex;
      }
      setActiveIndex(index);
    }

    function activationOffset() {
      const styles = getComputedStyle(document.documentElement);
      const headerHeight = Number.parseFloat(styles.getPropertyValue("--header-height")) || 0;
      return headerHeight + 44;
    }

    const tracking = {
      trigger: list,
      start: () => `top ${activationOffset()}px`,
      end: () => `bottom ${activationOffset()}px`,
    };
    const tracker = ScrollTrigger.create({
      ...tracking,
      onRefresh: (trigger) => {
        offsets = entries.map((entry) => entry.offsetTop);
        updateActive(trigger);
      },
      onUpdate: updateActive,
    });

    const media = gsap.matchMedia(list);
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 880px)",
    }, (context) => {
      if (!context.conditions?.motion) return;

      gsap.fromTo(line, { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { ...tracking, scrub: .35 },
      });

      entries.forEach((entry, index) => {
        const card = entry.querySelector("[data-slot='timeline-entry']");
        if (!card) return;

        gsap.from(card, {
          x: context.conditions?.desktop ? (index % 2 === 0 ? -25 : 25) : 0,
          y: 30,
          opacity: 0,
          ease: "power2.out",
          duration,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: entry, start: "top 96%", once: true },
        });
      });
    });

    return () => {
      media.revert();
      tracker.kill();
    };
  }, [duration, items]);

  function jumpToMilestone(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const hash = event.currentTarget.hash;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
    setActiveIndex(index);
  }

  return (
    <section className={styles.timeline} id={id} aria-labelledby={`${id}-title`}>
      <div className={`site-width section-space ${styles.layout}`}>
        <div className={styles.overview}>
          <div>
            <h2 id={`${id}-title`}>{title}</h2>
            <nav aria-label="Filsi ajaloo aastad">
              <ul className={styles.years} role="list">
                {items.map((item, index) => (
                  <li key={item.year}>
                    <a
                      href={`#${id}-${item.year}`}
                      aria-current={index === activeIndex ? "location" : undefined}
                      onClick={(event) => jumpToMilestone(event, index)}
                    >
                      {item.year}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className={styles.photo}>
            <Image src={imageUrl} alt={imageAlt} fill sizes="(max-width: 879px) 90vw, 430px" />
            <div className={styles.photoCaption} aria-hidden="true">
              <div key={current.year} className={styles.current}>
                <span>{current.year}</span>
                <p>{current.title}</p>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.track}>
          <div className={styles.rail} aria-hidden="true"><span data-slot="timeline-progress" ref={lineRef} /></div>
          <ol className={styles.entries} role="list" ref={listRef}>
            {items.map((item, index) => (
              <li key={item.year} id={`${id}-${item.year}`} tabIndex={-1} data-active={index === activeIndex}>
                <span className={styles.branch} aria-hidden="true" />
                <span className={styles.marker} aria-hidden="true" />
                <div className={styles.entryCard} data-slot="timeline-entry">
                  <time dateTime={item.dateTime}>{item.year}</time>
                  <h3>{item.title}</h3>
                  <div className={styles.content}>{item.content}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
