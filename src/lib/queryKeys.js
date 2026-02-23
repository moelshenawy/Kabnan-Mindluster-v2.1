import { isTaskColumn } from "@/types/task";

export const taskKeys = {
  all: ["tasks"],
  lists: () => [...taskKeys.all, "list"],
  list: (params) => [...taskKeys.lists(), params],
};

export function readTaskListParams(queryKey) {
  if (!Array.isArray(queryKey) || queryKey.length !== 3) {
    return null;
  }

  if (queryKey[0] !== "tasks" || queryKey[1] !== "list") {
    return null;
  }

  const params = queryKey[2];
  if (typeof params !== "object" || params === null) {
    return null;
  }

  if (
    !isTaskColumn(params.column) ||
    typeof params.searchTerm !== "string" ||
    typeof params.pageSize !== "number"
  ) {
    return null;
  }

  return params;
}
