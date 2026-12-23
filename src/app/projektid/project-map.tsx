"use client";

import dynamic from "next/dynamic";
import type {MappedProject} from "@/sanity/lib/content";
import styles from "./project-map.module.css";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => <div className={styles.loading} aria-hidden="true" />,
});

export function ProjectMap({ projects }: { projects: MappedProject[] }) {
  return (
    <div className={styles.shell}>
      <LeafletMap projects={projects} />
      <noscript>
        <p className={styles.unavailable}>Kaardi vaatamiseks lülitage JavaScript sisse või vaadake ülal olevat objektide loendit.</p>
      </noscript>
    </div>
  );
}
