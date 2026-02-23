"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteTask } from "@/lib/api";
import {
  cancelTaskColumns,
  collectTaskQuerySnapshots,
  invalidateTaskColumns,
  removeTaskFromInfiniteData,
  restoreTaskQuerySnapshots,
  updateTaskQueries,
} from "@/lib/cacheTasks";

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (task) => {
      await deleteTask(task.id);
      return task;
    },
    onMutate: async (task) => {
      await cancelTaskColumns(queryClient, [task.column]);
      const snapshots = collectTaskQuerySnapshots(queryClient, [task.column]);

      updateTaskQueries(queryClient, [task.column], (data, params) =>
        removeTaskFromInfiniteData(data, params, task.id),
      );

      return { snapshots, column: task.column };
    },
    onError: (_error, _task, context) => {
      if (!context) {
        return;
      }

      restoreTaskQuerySnapshots(queryClient, context.snapshots);
    },
    onSuccess: async (task) => {
      await invalidateTaskColumns(queryClient, [task.column]);
    },
  });
}
