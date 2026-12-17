"use client";

import dynamic from "next/dynamic";
import type { Project } from "@/content/projects";
import styles from "./project-map.module.css";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => <div className={styles.loading} aria-hidden="true" />,
});

export function ProjectMap({ projects }: { projects: Project[] }) {
  return (
    <div className={styles.shell}>
      <LeafletMap projects={projects} />
      <noscript>
        <p className={styles.unavailable}>Kaardi vaatamiseks lülitage JavaScript sisse või vaadake allolevat objektide loendit.</p>
      </noscript>
    </div>
  );
}
