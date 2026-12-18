import { formatDueDateInput } from './taskSchemas.js';

/**
 * Adds a whole number of calendar days to a base Date at local noon (12:00:00)
 * so DST or timezone shifts never skip a day.
 *
 * @param {Date} baseDate - Starting date.
 * @param {number} days - Whole days to add.
 * @returns {Date} New Date shifted by `days`.
 */
export function addCalendarDays(baseDate, days) {
  return new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + days,
    12,
    0,
    0,
    0
  );
}

/**
 * Generates quick-pick due date presets for the Add/Edit Task screen.
 *
 * @param {Date} [now=new Date()] - Reference date.
 * @returns {Array<{ key: string, label: string, date: Date, iso: string }>} Quick-pick options.
 */
export function getQuickPickDates(now = new Date()) {
  const presets = [
    { key: 'today', label: 'Today', offset: 0 },
    { key: 'tomorrow', label: 'Tomorrow', offset: 1 },
    { key: 'in3days', label: '+3 Days', offset: 3 },
    { key: 'nextWeek', label: 'Next Week', offset: 7 },
  ];

  return presets.map(({ key, label, offset }) => {
    const date = addCalendarDays(now, offset);
    return {
      key,
      label,
      date,
      iso: formatDueDateInput(date),
    };
  });
}

/**
 * Determines whether an incomplete task is overdue relative to today's local calendar date.
 *
 * @param {Date | null | undefined} dueDate - Task due date.
 * @param {boolean} completed - Whether the task is already completed.
 * @param {Date} [now=new Date()] - Reference current date.
 * @returns {boolean} True when incomplete and due before today.
 */
export function isTaskOverdue(dueDate, completed, now = new Date()) {
  if (completed || !(dueDate instanceof Date) || Number.isNaN(dueDate.getTime())) {
    return false;
  }
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );
  const dueStart = new Date(
    dueDate.getFullYear(),
    dueDate.getMonth(),
    dueDate.getDate(),
    0,
    0,
    0,
    0
  );
  return dueStart.getTime() < todayStart.getTime();
}

/**
 * Formats a Date into a concise, human-readable label (e.g. `20 Dec 2026`).
 *
 * @param {Date | null | undefined} date - Date to display.
 * @returns {string} Readable date string, or `No date` when invalid.
 */
export function formatDisplayDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return 'No date';
  }
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
