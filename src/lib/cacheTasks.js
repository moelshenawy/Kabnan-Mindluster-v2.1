import { readTaskListParams } from "./queryKeys";
import { matchesTaskSearch } from "./taskMatching";

function getColumnSet(columns) {
  const uniqueColumns = [...new Set(columns)];
  return uniqueColumns.length ? new Set(uniqueColumns) : null;
}

function rebuildLoadedPages(data, tasks, params, totalOverride) {
  if (!data.pages.length) {
    return data;
  }

  const pageSize = params.pageSize;
  const capacity = data.pages.length * pageSize;
  const visibleTasks = tasks.slice(0, capacity);

  const pages = data.pages.map((page, pageIndex) => {
    const start = pageIndex * pageSize;
    const pageItems = visibleTasks.slice(start, start + pageSize);
    const total = totalOverride ?? page.total;
    const hasMore =
      typeof total === "number"
        ? (pageIndex + 1) * pageSize < total
        : pageItems.length === pageSize;

    return {
      ...page,
      page: pageIndex + 1,
      limit: pageSize,
      items: pageItems,
      total,
      hasMore,
    };
  });

  return { ...data, pages };
}

export function flattenTaskPages(data) {
  return data?.pages.flatMap((page) => page.items) ?? [];
}

export function upsertTaskInInfiniteData(data, params, task) {
  if (!data) {
    return data;
  }

  const currentTasks = flattenTaskPages(data);
  const hadTask = currentTasks.some((item) => item.id === task.id);
  const includeTask = task.column === params.column && matchesTaskSearch(task, params.searchTerm);

  const nextTasks = currentTasks.filter((item) => item.id !== task.id);
  if (includeTask) {
    nextTasks.push(task);
  }

  nextTasks.sort((a, b) => a.order - b.order);

  const currentTotal = data.pages[0]?.total;
  let nextTotal = currentTotal;

  if (typeof currentTotal === "number") {
    if (!hadTask && includeTask) {
      nextTotal = currentTotal + 1;
    } else if (hadTask && !includeTask) {
      nextTotal = Math.max(0, currentTotal - 1);
    }
  }

  return rebuildLoadedPages(data, nextTasks, params, nextTotal);
}

export function removeTaskFromInfiniteData(data, params, taskId) {
  if (!data) {
    return data;
  }

  const currentTasks = flattenTaskPages(data);
  const hadTask = currentTasks.some((item) => item.id === taskId);
  if (!hadTask) {
    return data;
  }

  const nextTasks = currentTasks.filter((item) => item.id !== taskId);
  const currentTotal = data.pages[0]?.total;
  const nextTotal = typeof currentTotal === "number" ? Math.max(0, currentTotal - 1) : undefined;

  return rebuildLoadedPages(data, nextTasks, params, nextTotal);
}

function isQueryInColumns(queryKey, columnSet) {
  const params = readTaskListParams(queryKey);
  return Boolean(params && columnSet.has(params.column));
}

function getTaskQueryEntries(queryClient, columnSet) {
  return queryClient.getQueriesData({
    predicate: (query) => isQueryInColumns(query.queryKey, columnSet),
  });
}

export async function cancelTaskColumns(queryClient, columns) {
  const columnSet = getColumnSet(columns);
  if (!columnSet) {
    return;
  }

  await queryClient.cancelQueries({
    predicate: (query) => isQueryInColumns(query.queryKey, columnSet),
  });
}

export async function invalidateTaskColumns(queryClient, columns) {
  const columnSet = getColumnSet(columns);
  if (!columnSet) {
    return;
  }

  await queryClient.invalidateQueries({
    predicate: (query) => isQueryInColumns(query.queryKey, columnSet),
  });
}

export function collectTaskQuerySnapshots(queryClient, columns) {
  const columnSet = getColumnSet(columns);
  if (!columnSet) {
    return [];
  }

  return getTaskQueryEntries(queryClient, columnSet).map(([queryKey, data]) => ({ queryKey, data }));
}

export function restoreTaskQuerySnapshots(queryClient, snapshots) {
  for (const snapshot of snapshots) {
    queryClient.setQueryData(snapshot.queryKey, snapshot.data);
  }
}

export function updateTaskQueries(queryClient, columns, updater) {
  const columnSet = getColumnSet(columns);
  if (!columnSet) {
    return;
  }

  for (const [queryKey, data] of getTaskQueryEntries(queryClient, columnSet)) {
    const params = readTaskListParams(queryKey);
    if (!params) {
      continue;
    }

    const updated = updater(data, params);
    queryClient.setQueryData(queryKey, updated);
  }
}
