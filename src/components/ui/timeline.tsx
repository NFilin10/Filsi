"use client";

// Adapted from the Hyperiux Vault Product Timeline (https://vault.hyperiux.com).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Image from "next/image";
import {useTranslations} from "next-intl";
import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import styles from "./timeline.module.css";

export type TimelineItem = {
  id: string;
  title: string;
  anchorAliases?: readonly string[];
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
  const t = useTranslations("timeline");
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const horizontalTrigger = useRef<ScrollTrigger | null>(null);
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
    const initialFragment = window.location.hash;
    const initialTarget = document.getElementById(initialFragment.slice(1));

    media.add({ always: "all", horizontal: horizontalQuery, motion: motionQuery }, (context) => {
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
              drawLine(progress);
              setActiveIndex(Math.round(progress * (entries.length - 1)));
            },
          },
        });
        const trigger = motion.scrollTrigger ?? null;
        horizontalTrigger.current = trigger;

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
          const target = document.getElementById(window.location.hash.slice(1));
          const index = entries.findIndex((entry) => entry.contains(target));
          if (trigger && index >= 0) scrollToChapter(trigger, index, entries.length);
        }

        const initialHash = window.requestAnimationFrame(followHash);
        window.addEventListener("hashchange", followHash);
        return () => {
          window.cancelAnimationFrame(initialHash);
          window.removeEventListener("hashchange", followHash);
          split.revert();
          horizontalTrigger.current = null;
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

      if (!context.conditions?.motion) return;
      gsap.fromTo(line, { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { ...tracking, scrub: .35 },
      });
      for (const entry of entries) {
        const card = entry.querySelector("[data-slot='timeline-entry']");
        if (!card) continue;
        gsap.from(card, {
          y: 18,
          ease: "power2.out",
          duration,
          clearProps: "transform",
          scrollTrigger: { trigger: entry, start: "top 96%", once: true },
        });
      }
    });

    let active = true;
    if (initialTarget && !stage.contains(initialTarget)
      && (stage.compareDocumentPosition(initialTarget) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      // Font loading and pinning can move anchors below the timeline after navigation.
      void document.fonts.ready.then(() => {
        if (!active || window.location.hash !== initialFragment) return;
        ScrollTrigger.refresh();
        const top = initialTarget.getBoundingClientRect().top;
        if (top < headerHeight() || top >= window.innerHeight) {
          initialTarget.scrollIntoView({ behavior: "instant" });
        }
      });
    }

    return () => {
      active = false;
      media.revert();
    };
  }, [duration, items]);

  function jumpToChapter(event: MouseEvent<HTMLAnchorElement>, index: number) {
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
            <nav aria-label={t("chapterNavigation")}>
              <ul className={styles.chapters} role="list">
                {items.map((item, index) => (
                  <li key={item.id}>
                    <a
                      href={`#${id}-${item.id}`}
                      aria-current={index === activeIndex ? "location" : undefined}
                      onClick={(event) => jumpToChapter(event, index)}
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className={styles.photo}>
            <Image src={imageUrl} alt={imageAlt} fill sizes="(max-width: 879px) 90vw, 430px" />
            <div className={styles.photoCaption} aria-hidden="true">
              <p key={current.id} className={styles.current}>{current.title}</p>
            </div>
          </div>
        </div>
        <div className={styles.track} ref={viewportRef}>
          <div className={styles.rail} aria-hidden="true"><span data-slot="timeline-progress" ref={lineRef} /></div>
          <ol className={styles.entries} role="list" ref={listRef}>
            {items.map((item, index) => (
              <li
                key={item.id}
                id={`${id}-${item.id}`}
                tabIndex={-1}
                data-active={index === activeIndex}
                onFocus={() => {
                  const trigger = horizontalTrigger.current;
                  if (trigger && index !== activeIndex) scrollToChapter(trigger, index, items.length);
                }}
              >
                <span className={styles.branch} aria-hidden="true" />
                <span className={styles.marker} aria-hidden="true" />
                {item.anchorAliases?.map((alias) => (
                  <span className={styles.anchorAlias} id={`${id}-${alias}`} key={alias} aria-hidden="true" />
                ))}
                <div className={styles.entryCard} data-slot="timeline-entry">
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
