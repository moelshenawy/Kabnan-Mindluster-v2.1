export const TASK_COLUMNS = ["backlog", "in_progress", "review", "done"];
export const TASK_PRIORITIES = ["low", "medium", "hard"];

export function isTaskColumn(value) {
  return typeof value === "string" && TASK_COLUMNS.includes(value);
}

export function isTaskPriority(value) {
  return typeof value === "string" && TASK_PRIORITIES.includes(value);
}
