export {projectPath} from "@/i18n/navigation";

export function projectYears(project: {completed: string[]}) {
  return [...new Set(project.completed.map((month) => month.slice(0, 4)))].join(", ");
}
