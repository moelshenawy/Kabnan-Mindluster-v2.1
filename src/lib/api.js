import axios from "axios";
import seedDb from "../../db.json";

import { matchesTaskSearch } from "@/lib/taskMatching";
import { isTaskColumn, isTaskPriority } from "@/types/task";

const IS_PRODUCTION = process.env.NODE_ENV === "production";
const OFFLINE_FALLBACK_ENABLED = !IS_PRODUCTION;
const DEFAULT_API_BASE_URL = "https://kabnan-mindluster-v21-production.up.railway.app";

function resolveApiBaseUrl() {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (configuredBaseUrl) {
    return configuredBaseUrl.replace(/\/+$/, "");
  }

  if (IS_PRODUCTION) {
    throw new Error(
      "Missing NEXT_PUBLIC_API_BASE_URL in production. Set it to your Railway API URL.",
    );
  }

  return DEFAULT_API_BASE_URL;
}

const API_BASE_URL = resolveApiBaseUrl();

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const LOCAL_TASKS_STORAGE_KEY = "mind-luster.tasks.v1";

function isRecord(value) {
  return typeof value === "object" && value !== null;
}

function parseNumber(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function isCancellationError(error) {
  return axios.isAxiosError(error) && error.code === "ERR_CANCELED";
}

function shouldUseOfflineFallback(error) {
  if (!OFFLINE_FALLBACK_ENABLED) {
    return false;
  }

  if (!axios.isAxiosError(error)) {
    return false;
  }

  if (isCancellationError(error)) {
    return false;
  }

  return !error.response;
}

function normalizeTask(value) {
  if (!isRecord(value)) {
    return null;
  }

  const id = parseNumber(value.id);
  const order = parseNumber(value.order);
  if (id === null || order === null) {
    return null;
  }

  if (!isTaskColumn(value.column)) {
    return null;
  }

  if (typeof value.title !== "string" || typeof value.description !== "string") {
    return null;
  }

  const priority = isTaskPriority(value.priority) ? value.priority : "medium";

  return {
    id,
    title: value.title,
    description: value.description,
    column: value.column,
    order,
    priority,
  };
}

function cloneTask(task) {
  return { ...task };
}

function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.order !== b.order) {
      return a.order - b.order;
    }

    return a.id - b.id;
  });
}

const fallbackSeedTasks = sortTasks(
  Array.isArray(seedDb?.tasks) ? seedDb.tasks.map(normalizeTask).filter(Boolean) : [],
);

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readOfflineTasks() {
  if (!canUseStorage()) {
    return fallbackSeedTasks.map(cloneTask);
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_TASKS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return sortTasks(parsed.map(normalizeTask).filter(Boolean));
      }
    }
  } catch {
    // Fall back to seeded data when localStorage payload is malformed.
  }

  const seeded = fallbackSeedTasks.map(cloneTask);

  try {
    window.localStorage.setItem(LOCAL_TASKS_STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // Ignore storage write failures and continue with in-memory seeded data.
  }

  return seeded;
}

function writeOfflineTasks(tasks) {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(LOCAL_TASKS_STORAGE_KEY, JSON.stringify(sortTasks(tasks)));
  } catch {
    // Ignore storage write failures in restricted browser contexts.
  }
}

function getNextTaskId(tasks) {
  const maxId = tasks.reduce((highest, task) => Math.max(highest, task.id), 0);
  return maxId + 1;
}

function fetchTasksPageOffline({ column, searchTerm, page, limit }) {
  const filtered = readOfflineTasks().filter(
    (task) => task.column === column && matchesTaskSearch(task, searchTerm),
  );
  const total = filtered.length;
  const start = Math.max(0, (page - 1) * limit);
  const items = filtered.slice(start, start + limit).map(cloneTask);

  return {
    items,
    page,
    limit,
    total,
    hasMore: page * limit < total,
  };
}

function createTaskOffline(input) {
  const tasks = readOfflineTasks();
  const candidate = normalizeTask({
    ...input,
    id: getNextTaskId(tasks),
    order: parseNumber(input.order) ?? 0,
  });
  if (!candidate) {
    throw new Error("Invalid task payload.");
  }

  const nextTasks = sortTasks([...tasks, candidate]);
  writeOfflineTasks(nextTasks);
  return candidate;
}

function updateTaskOffline(input) {
  const id = parseNumber(input.id);
  if (id === null) {
    throw new Error("Task id is required.");
  }

  const tasks = readOfflineTasks();
  const taskIndex = tasks.findIndex((task) => task.id === id);
  if (taskIndex < 0) {
    throw new Error("Task not found.");
  }

  const candidate = normalizeTask({
    ...tasks[taskIndex],
    ...input,
    id,
    order: input.order === undefined ? tasks[taskIndex].order : parseNumber(input.order),
  });
  if (!candidate) {
    throw new Error("Invalid task payload.");
  }

  tasks[taskIndex] = candidate;
  writeOfflineTasks(tasks);
  return candidate;
}

function deleteTaskOffline(id) {
  const taskId = parseNumber(id);
  if (taskId === null) {
    return;
  }

  const tasks = readOfflineTasks();
  const nextTasks = tasks.filter((task) => task.id !== taskId);
  if (nextTasks.length === tasks.length) {
    return;
  }

  writeOfflineTasks(nextTasks);
}

function getResponseItems(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (isRecord(payload) && Array.isArray(payload.data)) {
    return payload.data;
  }

  return [];
}

function getResponseTotal(payload, headerValue) {
  const headerTotal = parseNumber(headerValue);
  if (headerTotal !== null) {
    return headerTotal;
  }

  if (isRecord(payload)) {
    const itemTotal = parseNumber(payload.items);
    if (itemTotal !== null) {
      return itemTotal;
    }
  }

  return undefined;
}

export async function fetchTasksPage({
  column,
  searchTerm,
  page,
  limit,
  signal,
}) {
  const term = searchTerm.trim();

  try {
    const response = await apiClient.get("/tasks", {
      params: {
        column,
        _sort: "order",
        _order: "asc",
        _page: page,
        _limit: limit,
        ...(term ? { q: term } : {}),
      },
      signal,
    });

    const items = getResponseItems(response.data).map(normalizeTask).filter(Boolean);
    const total = getResponseTotal(response.data, response.headers["x-total-count"]);
    const hasMore = typeof total === "number" ? page * limit < total : items.length === limit;

    return {
      items,
      page,
      limit,
      total,
      hasMore,
    };
  } catch (error) {
    if (shouldUseOfflineFallback(error)) {
      return fetchTasksPageOffline({
        column,
        searchTerm: term,
        page,
        limit,
      });
    }

    throw error;
  }
}

export async function createTask(input) {
  try {
    const response = await apiClient.post("/tasks", input);
    const task = normalizeTask(response.data);
    if (!task) {
      throw new Error("API returned invalid task payload.");
    }

    return task;
  } catch (error) {
    if (shouldUseOfflineFallback(error)) {
      return createTaskOffline(input);
    }

    throw error;
  }
}

export async function updateTask(input) {
  const { id, ...patch } = input;

  try {
    const response = await apiClient.patch(`/tasks/${id}`, patch);
    const task = normalizeTask(response.data);
    if (!task) {
      throw new Error("API returned invalid task payload.");
    }

    return task;
  } catch (error) {
    if (shouldUseOfflineFallback(error)) {
      return updateTaskOffline(input);
    }

    throw error;
  }
}

export async function deleteTask(id) {
  try {
    await apiClient.delete(`/tasks/${id}`);
  } catch (error) {
    if (shouldUseOfflineFallback(error)) {
      deleteTaskOffline(id);
      return;
    }

    throw error;
  }
}

export function getApiErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }

    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}
