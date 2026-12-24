"use client";

import * as L from "leaflet";
import { ArrowDownRight, ArrowRight, Scan, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {useLocale, useTranslations} from "next-intl";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {projectPath, projectYears} from "@/content/projects";
import type {MappedProject} from "@/sanity/lib/content";
import "leaflet/dist/leaflet.css";
import styles from "./project-map.module.css";

const tileUrl = "https://tiles.maaamet.ee/tm/tms/1.0.0/hallkaart@GMC/{z}/{x}/{y}.png";
const markerSize = 44;

type Selection = {
  projects: MappedProject[];
  content: HTMLDivElement;
  popup: L.Popup;
  close: () => void;
};

function groupByMarkerOverlap(map: L.Map, projects: MappedProject[]) {
  return projects.reduce<MappedProject[][]>((groups, project) => {
    const point = map.project(project.coordinates);
    const nearby = groups.filter((group) => group.some((item) =>
      point.distanceTo(map.project(item.coordinates)) < markerSize + 4,
    ));

    return [...groups.filter((group) => !nearby.includes(group)), [...nearby.flat(), project]];
  }, []);
}

function MarkerDetails({ selection }: { selection: Selection }) {
  const locale = useLocale();
  const t = useTranslations();
  const [project, setProject] = useState(selection.projects[0]);
  const closeButton = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const focused = document.activeElement;
    // Leaflet reattaches the popup content when it recalculates its position.
    const focusInside = focused instanceof HTMLElement && selection.content.contains(focused);
    selection.popup.update();
    const target = focusInside ? focused : closeButton.current;
    let frame = 0;
    let attempts = 0;

    function focusAfterLayout() {
      if (!target?.isConnected) return;
      if (getComputedStyle(target).visibility === "visible") {
        target.focus({ preventScroll: true });
      } else if (++attempts < 30) {
        frame = requestAnimationFrame(focusAfterLayout);
      }
    }

    frame = requestAnimationFrame(focusAfterLayout);
    return () => cancelAnimationFrame(frame);
  }, [project, selection]);

  return (
    <div
      className={styles.markerDetails}
      id="project-marker-details"
      role="dialog"
      aria-labelledby="project-marker-title"
      onKeyDown={(event) => {
        // Arrow keys and space inside the card should not pan the map.
        event.stopPropagation();
        if (event.key === "Escape") selection.close();
      }}
    >
      <div className={styles.markerPhoto}>
        {project.cover && <Image src={project.cover.src} alt={project.cover.alt} fill sizes="280px" loading="eager" />}
        <button ref={closeButton} type="button" className={styles.close} aria-label={t("map.closeProjectDetails")} onClick={selection.close}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className={styles.markerBody}>
        {selection.projects.length > 1 && (
          <div className={styles.projectChoices} role="group" aria-label={t("map.nearbyProjects")}>
            {selection.projects.map((option) => (
              <button
                type="button"
                key={option.slug}
                aria-pressed={option === project}
                onClick={() => setProject(option)}
              >
                {option.name}
              </button>
            ))}
          </div>
        )}
        <div aria-live="polite">
          <p className={styles.markerCategory}>{project.category}</p>
          <h3 id="project-marker-title">{project.name}</h3>
          <dl className={styles.markerMetadata}>
            <div><dt>{t("projects.address")}</dt><dd>{project.address}</dd></div>
            <div><dt>{t("projects.completion")}</dt><dd>{projectYears(project)}</dd></div>
          </dl>
        </div>
        <div className={styles.markerLinks}>
          <Link className="text-link" href={projectPath(project.slug, locale)}>
            {t("actions.viewProject")} <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <a className="text-link" href={`#projekt-${project.slug}`}>
            {t("map.viewInList")} <ArrowDownRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default function LeafletMap({ projects }: { projects: MappedProject[] }) {
  const t = useTranslations("map");
  const containerRef = useRef<HTMLDivElement>(null);
  const resetRef = useRef<(() => void) | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [tilesUnavailable, setTilesUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const map = L.map(container, {
      minZoom: 8,
      maxZoom: 18,
      scrollWheelZoom: false,
      zoomControl: false,
      attributionControl: false,
      zoomAnimation: !reduceMotion,
      fadeAnimation: !reduceMotion,
    });
    L.control.zoom({ zoomInTitle: t("zoomIn"), zoomOutTitle: t("zoomOut") }).addTo(map);
    L.control.attribution({ prefix: false }).addAttribution(`${t("baseMapAttributionLabel")}: <a href="https://geoportaal.maaamet.ee/">Maa- ja Ruumiamet</a>`).addTo(map);

    const bounds = L.latLngBounds(projects.map((project) => project.coordinates));
    const reset = () => {
      map.closePopup();
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 13, animate: false });
    };

    const tiles = L.tileLayer(tileUrl, { tms: true, noWrap: true, className: styles.baseTiles });
    let tilesLoaded = false;
    tiles.on("loading", () => { tilesLoaded = false; });
    tiles.on("tileload", () => { tilesLoaded = true; });
    tiles.on("load", () => {
      const visibleTiles = tiles.getContainer()?.querySelectorAll<HTMLImageElement>("img");
      const hasTiles = tilesLoaded || Array.from(visibleTiles ?? []).some((tile) => tile.naturalWidth > 0);
      setTilesUnavailable(!hasTiles);
    });
    reset();
    tiles.addTo(map);
    const markers = L.layerGroup().addTo(map);
    let lastGroups = "";

    function renderMarkers() {
      const groups = groupByMarkerOverlap(map, projects);
      const groupKey = groups.map((group) => group.map((project) => project.slug).join(",")).join("|");
      if (groupKey === lastGroups) return;

      lastGroups = groupKey;
      map.closePopup();
      markers.clearLayers();

      for (const group of groups) {
        const center = L.latLngBounds(group.map((project) => project.coordinates)).getCenter();
        const button = document.createElement("button");
        const dot = document.createElement("span");
        const grouped = group.length > 1;
        const names = group.map((project) => project.name).join(", ");
        button.type = "button";
        button.className = styles.marker;
        button.setAttribute("aria-label", grouped ? t("groupedMarker", {count: group.length, names}) : names);
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-expanded", "false");
        dot.className = styles.markerDot;
        dot.setAttribute("aria-hidden", "true");
        if (grouped) dot.textContent = String(group.length);
        button.append(dot);
        L.DomEvent.disableClickPropagation(button);

        const icon = L.divIcon({
          html: button,
          className: styles.markerIcon,
          iconSize: [markerSize, markerSize],
        });
        L.marker(center, { icon, keyboard: false }).addTo(markers);
        button.addEventListener("focus", () => map.panInside(center, { padding: [24, 24], animate: false }));
        button.addEventListener("click", () => {
          if (button.getAttribute("aria-expanded") === "true") {
            map.closePopup();
            return;
          }

          const content = document.createElement("div");
          const popup = L.popup({
            className: styles.popup,
            closeButton: false,
            autoPanPaddingTopLeft: [12, 12],
            autoPanPaddingBottomRight: [12, 28],
            offset: [0, -16],
          }).setLatLng(center).setContent(content);

          popup.on("remove", () => {
            button.setAttribute("aria-expanded", "false");
            button.removeAttribute("aria-controls");
            setSelection((current) => current?.popup === popup ? null : current);
          });
          popup.openOn(map);
          button.setAttribute("aria-expanded", "true");
          button.setAttribute("aria-controls", "project-marker-details");
          setSelection({
            projects: group,
            content,
            popup,
            close: () => {
              popup.close();
              button.focus({ preventScroll: true });
            },
          });
        });
      }
    }

    resetRef.current = reset;
    renderMarkers();
    map.on("zoomend", renderMarkers);

    return () => {
      resetRef.current = null;
      map.remove();
    };
  }, [projects, t]);

  return (
    <>
      <div ref={containerRef} className={styles.map} role="region" aria-label={t("label")} />
      <button
        className={`icon-button ${styles.reset}`}
        type="button"
        aria-label={t("showAll")}
        title={t("showAll")}
        onClick={() => resetRef.current?.()}
      >
        <Scan size={20} aria-hidden="true" />
      </button>
      {tilesUnavailable && <p className={styles.unavailable} role="status">{t("unavailable")}</p>}
      {selection && createPortal(<MarkerDetails selection={selection} />, selection.content)}
    </>
  );
}
