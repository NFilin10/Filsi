"use client";

import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {useLocale, useTranslations} from "next-intl";
import { useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { mapLink } from "../content/company";
import { projectPath, projectYears } from "../content/projects";
import type {WebsiteProject} from "@/sanity/lib/content";

const desktopQuery = "(min-width: 880px)";

function subscribeToDesktop(onChange: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function ProjectLabel({ project }: { project: WebsiteProject }) {
  return (
    <span className="project-option-label">
      <span className="project-option-category">{project.category}</span>
      <span className="project-option-name">{project.name}</span>
    </span>
  );
}

export function ProjectShowcase({items, copy}: {
  items: WebsiteProject[];
  copy?: {heading?: string; text?: string; eyebrow?: string};
}) {
  const locale = useLocale();
  const t = useTranslations();
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileExpanded, setMobileExpanded] = useState(true);
  const tabsRef = useRef<HTMLDivElement>(null);
  const desktop = useSyncExternalStore(
    subscribeToDesktop,
    () => window.matchMedia(desktopQuery).matches,
    () => false,
  );

  function select(index: number) {
    setActiveIndex(index);
    setMobileExpanded(true);
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowUp":
        next = (index - 1 + items.length) % items.length;
        break;
      case "ArrowDown":
        next = (index + 1) % items.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = items.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    select(next);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>("[role='tab']")[next]?.focus();
  }

  return (
    <div className="project-showcase">
      <div className="project-showcase-intro">
        <p className="eyebrow">{copy?.eyebrow}</p>
        <h2 id="projects-title">{copy?.heading ?? t("projects.featuredTabsLabel")}</h2>
        <p className="section-description mt-4">{copy?.text}</p>
        <div className="project-tabs" role="tablist" aria-labelledby="projects-title" aria-orientation="vertical" ref={tabsRef}>
          {items.map((project, index) => (
            <button
              key={project.slug}
              className="project-option"
              id={`project-tab-${project.slug}`}
              type="button"
              role="tab"
              aria-selected={activeIndex === index}
              aria-controls={`project-panel-${project.slug}`}
              tabIndex={activeIndex === index ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              <ProjectLabel project={project} />
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div className="project-panels">
        {items.map((project, index) => {
          const expanded = activeIndex === index && mobileExpanded;
          const panelId = `project-panel-${project.slug}`;
          const triggerId = `project-toggle-${project.slug}`;
          return (
            <div className="project-entry" key={project.slug}>
              <h3 className="project-mobile-heading">
                <button
                  className="project-option"
                  id={triggerId}
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => {
                    if (expanded) setMobileExpanded(false);
                    else select(index);
                  }}
                >
                  <ProjectLabel project={project} />
                  <ChevronDown size={20} aria-hidden="true" />
                </button>
              </h3>
              <div
                className="project-preview"
                id={panelId}
                role={desktop ? "tabpanel" : "region"}
                aria-labelledby={desktop ? `project-tab-${project.slug}` : triggerId}
                hidden={desktop ? activeIndex !== index : !expanded}
                tabIndex={desktop ? 0 : undefined}
              >
                <div className="project-image">
                  {project.cover && <Image src={project.cover.src} alt={project.cover.alt}
                    fill
                    sizes="(max-width: 879px) 90vw, (max-width: 1440px) 54vw, 760px"
                  />}
                </div>
                <div className="project-preview-footer">
                  <dl>
                    <div><dt>{t("projects.location")}</dt><dd>{project.address}</dd></div>
                    <div><dt>{t("projects.completion")}</dt><dd>{projectYears(project)}</dd></div>
                  </dl>
                  <div className="project-preview-actions">
                    <Link className="text-link" href={projectPath(project.slug, locale)}>
                      {t("actions.viewProject")} <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                    {project.coordinates && <a className="text-link" href={mapLink(project.coordinates.join(", "))} aria-label={t("map.projectOnMap", {projectName: project.name})}>
                      {t("map.onMap")} <ArrowUpRight size={16} aria-hidden="true" />
                    </a>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
