"use client";

import dynamic from "next/dynamic";
import {useTranslations} from "next-intl";
import type {MappedProject} from "@/sanity/lib/content";
import styles from "./project-map.module.css";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => <div className={styles.loading} aria-hidden="true" />,
});

export function ProjectMap({ projects }: { projects: MappedProject[] }) {
  const t = useTranslations("map");
  return (
    <div className={styles.shell}>
      <LeafletMap projects={projects} />
      <noscript>
        <p className={styles.unavailable}>{t("javascriptRequired")}</p>
      </noscript>
    </div>
  );
}
