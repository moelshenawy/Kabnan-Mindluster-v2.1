"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateTask } from "@/lib/api";
import {
  cancelTaskColumns,
  collectTaskQuerySnapshots,
  invalidateTaskColumns,
  restoreTaskQuerySnapshots,
  upsertTaskInInfiniteData,
  updateTaskQueries,
} from "@/lib/cacheTasks";

function getAffectedColumns(previousTask, input) {
  const sourceColumn = previousTask?.column;
  const targetColumn = input.column ?? sourceColumn;

  return [...new Set([sourceColumn, targetColumn].filter(Boolean))];
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ input, rebalancePatches }) => {
      const updatedTask = await updateTask(input);

      if (rebalancePatches?.length) {
        const extraPatches = rebalancePatches.filter(
          (patch) => patch.id !== updatedTask.id || patch.order !== updatedTask.order,
        );

        if (extraPatches.length) {
          await Promise.all(extraPatches.map((patch) => updateTask({ id: patch.id, order: patch.order })));
        }
      }

      return updatedTask;
    },
    onMutate: async ({ input, previousTask }) => {
      const affectedColumns = getAffectedColumns(previousTask, input);
      if (!affectedColumns.length || !previousTask) {
        return { snapshots: [], affectedColumns };
      }

      await cancelTaskColumns(queryClient, affectedColumns);
      const snapshots = collectTaskQuerySnapshots(queryClient, affectedColumns);

      const optimisticTask = {
        ...previousTask,
        ...input,
        column: input.column ?? previousTask.column,
        order: input.order ?? previousTask.order,
      };

      updateTaskQueries(queryClient, affectedColumns, (data, params) =>
        upsertTaskInInfiniteData(data, params, optimisticTask),
      );

      return { snapshots, affectedColumns };
    },
    onError: (_error, _variables, context) => {
      if (!context) {
        return;
      }

      restoreTaskQuerySnapshots(queryClient, context.snapshots);
    },
    onSuccess: async (_updatedTask, variables, context) => {
      const columns = context?.affectedColumns?.length
        ? context.affectedColumns
        : getAffectedColumns(variables.previousTask, variables.input);

      await invalidateTaskColumns(queryClient, columns);
    },
  });
}
