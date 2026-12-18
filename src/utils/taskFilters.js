import {
  TASK_FILTER_ALL,
  TASK_PRIORITY_RANK,
  TASK_STATUS_FILTERS,
} from '../constants/tasks.js';

/**
 * Converts a Date (or date-like value) into epoch milliseconds for safe comparison.
 * Invalid or missing dates return `Number.POSITIVE_INFINITY` so they always sort last.
 *
 * @param {unknown} value - JS Date, Timestamp-like object, or null/undefined.
 * @returns {number} Epoch milliseconds or `Infinity`.
 */
function toComparableTime(value) {
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isNaN(ms) ? Number.POSITIVE_INFINITY : ms;
  }
  if (value && typeof value === 'object' && typeof value.toDate === 'function') {
    const ms = value.toDate().getTime();
    return Number.isNaN(ms) ? Number.POSITIVE_INFINITY : ms;
  }
  return Number.POSITIVE_INFINITY;
}

/**
 * Returns the numeric sort rank for a task priority (`high: 0`, `medium: 1`, `low: 2`).
 * Unknown priorities sort after known values.
 *
 * @param {string} priority - Task priority value.
 * @returns {number} Sort rank (lower sorts earlier).
 */
function getPriorityRank(priority) {
  return priority in TASK_PRIORITY_RANK
    ? TASK_PRIORITY_RANK[priority]
    : Number.POSITIVE_INFINITY;
}

/**
 * Deterministic comparator for tasks:
 * 1. `dueDate` ascending (earliest first)
 * 2. Higher `priority` first (`high` -> `medium` -> `low`)
 * 3. `createdAt` ascending (oldest first)
 *
 * @param {{ dueDate?: Date | null, priority?: string, createdAt?: Date | null }} a - First task.
 * @param {{ dueDate?: Date | null, priority?: string, createdAt?: Date | null }} b - Second task.
 * @returns {number} Negative if `a` sorts before `b`, positive if after, 0 if equal.
 */
export function compareTasks(a, b) {
  const dueDiff = toComparableTime(a?.dueDate) - toComparableTime(b?.dueDate);
  if (dueDiff !== 0) {
    return dueDiff;
  }

  const priorityDiff =
    getPriorityRank(a?.priority) - getPriorityRank(b?.priority);
  if (priorityDiff !== 0) {
    return priorityDiff;
  }

  const createdDiff =
    toComparableTime(a?.createdAt) - toComparableTime(b?.createdAt);
  if (createdDiff !== 0) {
    return createdDiff;
  }

  return 0;
}

/**
 * Returns a new array of tasks sorted by `compareTasks` without mutating the input array.
 *
 * @template T
 * @param {T[]} tasks - Raw task list.
 * @returns {T[]} New sorted array.
 */
export function sortTasks(tasks) {
  if (!Array.isArray(tasks)) {
    return [];
  }
  return [...tasks].sort(compareTasks);
}

/**
 * Filters tasks by priority (`all | low | medium | high`) and completion status
 * (`all | completed | incomplete`).
 *
 * @template {{ priority?: string, completed?: boolean }} T
 * @param {T[]} tasks - Task list to filter.
 * @param {{ priorityFilter?: string, statusFilter?: string }} [filters] - Active filter values.
 * @returns {T[]} Filtered tasks in original order.
 */
export function filterTasks(tasks, filters = {}) {
  if (!Array.isArray(tasks)) {
    return [];
  }

  const priorityFilter = filters.priorityFilter ?? TASK_FILTER_ALL;
  const statusFilter = filters.statusFilter ?? TASK_STATUS_FILTERS.ALL;

  return tasks.filter((task) => {
    if (
      priorityFilter !== TASK_FILTER_ALL &&
      task?.priority !== priorityFilter
    ) {
      return false;
    }

    if (statusFilter === TASK_STATUS_FILTERS.COMPLETED && !task?.completed) {
      return false;
    }

    if (statusFilter === TASK_STATUS_FILTERS.INCOMPLETE && task?.completed) {
      return false;
    }

    return true;
  });
}

/**
 * Filters and sorts a task list in one pure step for UI display.
 *
 * @template {{ priority?: string, completed?: boolean, dueDate?: Date | null, createdAt?: Date | null }} T
 * @param {T[]} tasks - Source task list from Firestore/store.
 * @param {{ priorityFilter?: string, statusFilter?: string }} [filters] - Active filters.
 * @returns {T[]} Filtered and deterministically sorted tasks.
 */
export function getVisibleTasks(tasks, filters = {}) {
  return sortTasks(filterTasks(tasks, filters));
}

/**
 * Computes summary counts for a task list (useful for headers and Profile stats).
 *
 * @param {Array<{ completed?: boolean, priority?: string }>} tasks - Source task list.
 * @returns {{ total: number, completed: number, incomplete: number, highPriorityPending: number, completionRate: number }} Task summary metrics.
 */
export function getTaskCounts(tasks) {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return {
      total: 0,
      completed: 0,
      incomplete: 0,
      highPriorityPending: 0,
      completionRate: 0,
    };
  }
  let completed = 0;
  let highPriorityPending = 0;
  for (const task of tasks) {
    if (task?.completed) {
      completed += 1;
    } else if (task?.priority === 'high') {
      highPriorityPending += 1;
    }
  }
  return {
    total: tasks.length,
    completed,
    incomplete: tasks.length - completed,
    highPriorityPending,
    completionRate: completed / tasks.length,
  };
}
