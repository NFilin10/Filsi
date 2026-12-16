"use client";

// Adapted from the Hyperiux Vault Product Timeline (https://vault.hyperiux.com).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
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

const motionQuery = "(prefers-reduced-motion: no-preference)";
const horizontalQuery = `(min-width: 1024px) and (min-height: 720px) and ${motionQuery}`;

function headerHeight() {
  return document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
}

function scrollToChapter(trigger: ScrollTrigger, index: number, count: number) {
  const progress = index / Math.max(1, count - 1);
  window.scrollTo({ top: trigger.start + progress * (trigger.end - trigger.start), behavior: "instant" });
  ScrollTrigger.update();
}

export default function Timeline({ id, title, items, imageUrl, imageAlt, duration = .65 }: TimelineProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const horizontalTrigger = useRef<ScrollTrigger | null>(null);
  const revealCard = useRef<((index: number) => void) | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const current = items[activeIndex];

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const heading = headingRef.current;
    const viewport = viewportRef.current;
    const list = listRef.current;
    const line = lineRef.current;
    if (!stage || !heading || !viewport || !list || !line) return;

    gsap.registerPlugin(ScrollTrigger, SplitText);
    const entries = Array.from(list.children) as HTMLLIElement[];
    const media = gsap.matchMedia(stage);
    media.add({ always: "all", horizontal: horizontalQuery, motion: motionQuery }, (context) => {
      const reveals = context.conditions?.motion ? entries.map((entry) => {
        const card = entry.querySelector("[data-slot='timeline-entry']");
        if (!card) return null;

        return gsap.fromTo(card,
          { y: 18, clipPath: "inset(100% 0% 0% 0%)" },
          {
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "power2.out",
            duration,
            paused: true,
            immediateRender: true,
            clearProps: "transform,clipPath",
          },
        );
      }) : [];

      function showCard(index: number) {
        const reveal = reveals[index];
        if (reveal?.paused()) reveal.play();
      }

      revealCard.current = showCard;

      if (context.conditions?.horizontal && entries.length > 1) {
        stage.dataset.layout = "horizontal";
        const distance = () => Math.max(1, list.offsetWidth - viewport.clientWidth);
        gsap.set(line, { scaleX: 0 });
        const drawLine = gsap.quickSetter(line, "scaleX");
        const motion = gsap.to(list, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: () => `top ${headerHeight()}px`,
            end: () => `+=${distance()}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate({ progress }) {
              const index = Math.round(progress * (entries.length - 1));
              drawLine(progress);
              setActiveIndex(index);
              if (progress > 0) {
                for (let chapter = 0; chapter <= index; chapter++) showCard(chapter);
              }
            },
          },
        });
        const trigger = motion.scrollTrigger ?? null;
        horizontalTrigger.current = trigger;
        ScrollTrigger.create({ trigger: stage, start: "top 60%", once: true, onEnter: () => showCard(0) });

        // Split only the plain heading. Milestone copy and its links stay intact.
        const split = SplitText.create(heading, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 70,
              duration: .45,
              ease: "power2.out",
              scrollTrigger: { trigger: stage, start: "top 85%", once: true },
            });
          },
        });

        function followHash() {
          const index = entries.findIndex((entry) => `#${entry.id}` === window.location.hash);
          if (trigger && index >= 0) scrollToChapter(trigger, index, entries.length);
        }

        const initialHash = window.requestAnimationFrame(followHash);
        window.addEventListener("hashchange", followHash);
        return () => {
          window.cancelAnimationFrame(initialHash);
          window.removeEventListener("hashchange", followHash);
          split.revert();
          horizontalTrigger.current = null;
          revealCard.current = null;
          delete stage.dataset.layout;
        };
      }

      let offsets: number[] = [];
      const markerPosition = () => headerHeight() + 44;
      function updateActive(trigger: ScrollTrigger) {
        const position = trigger.scroll() - trigger.start;
        let index = 0;
        for (const [entryIndex, offset] of offsets.entries()) {
          if (offset > position) break;
          index = entryIndex;
        }
        setActiveIndex(index);
      }
      const tracking = {
        trigger: list,
        start: () => `top ${markerPosition()}px`,
        end: () => `bottom ${markerPosition()}px`,
      };
      ScrollTrigger.create({
        ...tracking,
        onRefresh(trigger) {
          offsets = entries.map((entry) => entry.offsetTop);
          updateActive(trigger);
        },
        onUpdate: updateActive,
      });

      if (reveals.length) {
        gsap.fromTo(line, { scaleY: 0 }, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { ...tracking, scrub: .35 },
        });
        entries.forEach((entry, index) => {
          ScrollTrigger.create({ trigger: entry, start: "top 88%", once: true, onEnter: () => showCard(index) });
        });
      }
      return () => { revealCard.current = null; };
    });

    return () => media.revert();
  }, [duration, items]);

  function jumpToMilestone(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const hash = event.currentTarget.hash;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    const trigger = horizontalTrigger.current;
    if (trigger) scrollToChapter(trigger, index, items.length);
    else target.scrollIntoView({ block: "start", behavior: "instant" });
    target.focus({ preventScroll: true });
    setActiveIndex(index);
  }

  return (
    <section className={styles.timeline} id={id} aria-labelledby={`${id}-title`}>
      <div className={`site-width ${styles.layout}`} ref={stageRef}>
        <div className={styles.overview}>
          <div>
            <h2 id={`${id}-title`} ref={headingRef}>{title}</h2>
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
        <div className={styles.track} ref={viewportRef}>
          <div className={styles.rail} aria-hidden="true"><span data-slot="timeline-progress" ref={lineRef} /></div>
          <ol className={styles.entries} role="list" ref={listRef}>
            {items.map((item, index) => (
              <li
                key={item.year}
                id={`${id}-${item.year}`}
                tabIndex={-1}
                data-active={index === activeIndex}
                onFocus={() => {
                  revealCard.current?.(index);
                  const trigger = horizontalTrigger.current;
                  if (trigger && index !== activeIndex) scrollToChapter(trigger, index, items.length);
                }}
              >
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
