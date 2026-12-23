import { projectsPath } from "./company";

export function projectPath(slug: string) {
  return `${projectsPath}/${encodeURIComponent(slug)}`;
}

export function projectYears(project: {completed: string[]}) {
  return [...new Set(project.completed.map((month) => month.slice(0, 4)))].join(", ");
}
