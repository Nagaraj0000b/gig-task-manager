import { z } from 'zod';
import {
  TASK_LIMITS,
  TASK_MESSAGES,
  TASK_PRIORITY_VALUES,
} from '../constants/tasks.js';

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parses a Date instance or ISO/YYYY-MM-DD date string into a valid JS Date.
 * For date-only strings (`YYYY-MM-DD`), constructs a local calendar date at
 * noon (12:00:00) so timezone offsets do not shift the day backward/forward.
 *
 * @param {unknown} value - Raw date input from form or caller.
 * @returns {Date | null} Valid Date instance, or null if invalid.
 */
export function parseDueDateInput(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (DATE_ONLY_PATTERN.test(trimmed)) {
    const [year, month, day] = trimmed.split('-').map(Number);
    const parsed = new Date(year, month - 1, day, 12, 0, 0, 0);
    // Guard against rollover dates like 2026-02-31 -> 2026-03-03.
    if (
      parsed.getFullYear() === year &&
      parsed.getMonth() === month - 1 &&
      parsed.getDate() === day
    ) {
      return parsed;
    }
    return null;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Formats a JS Date into a `YYYY-MM-DD` string in the user's local timezone.
 *
 * @param {Date | null | undefined} date - Date to format.
 * @returns {string} Formatted `YYYY-MM-DD` string, or empty string if invalid.
 */
export function formatDueDateInput(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '';
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const dueDateSchema = z
  .unknown()
  .transform((value, ctx) => {
    const parsed = parseDueDateInput(value);
    if (!parsed) {
      ctx.addIssue({
        code: 'custom',
        message: TASK_MESSAGES.invalidDueDate,
      });
      return z.NEVER;
    }
    return parsed;
  });

const prioritySchema = z.enum(TASK_PRIORITY_VALUES, {
  error: TASK_MESSAGES.invalidPriority,
});

const titleSchema = z
  .string({ error: TASK_MESSAGES.titleRequired })
  .trim()
  .min(1, TASK_MESSAGES.titleRequired)
  .max(TASK_LIMITS.TITLE_MAX, TASK_MESSAGES.titleTooLong);

const descriptionSchema = z
  .string()
  .trim()
  .max(TASK_LIMITS.DESCRIPTION_MAX, TASK_MESSAGES.descriptionTooLong);

/**
 * Zod v4 schema for creating a new task.
 */
export const createTaskSchema = z.object({
  title: titleSchema,
  description: descriptionSchema.optional().default(''),
  dueDate: dueDateSchema,
  priority: prioritySchema,
});

/**
 * Zod v4 schema for partial task updates.
 * Rejects empty update objects to avoid no-op writes.
 */
export const updateTaskSchema = z
  .object({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    dueDate: dueDateSchema.optional(),
    priority: prioritySchema.optional(),
    completed: z.boolean({ error: TASK_MESSAGES.invalidCompleted }).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: TASK_MESSAGES.emptyUpdate,
  });

/**
 * Validates raw task creation input at the service boundary.
 *
 * @param {unknown} input - Raw task fields from caller/UI.
 * @returns {{ title: string, description: string, dueDate: Date, priority: 'low' | 'medium' | 'high' }} Validated task payload.
 * @throws {Error} When validation fails, containing the first issue message.
 */
export function validateCreateTaskInput(input) {
  const result = createTaskSchema.safeParse(input);
  if (!result.success) {
    throw new Error(
      result.error.issues[0]?.message ?? TASK_MESSAGES.genericError
    );
  }
  return result.data;
}

/**
 * Validates raw partial task update input at the service boundary.
 *
 * @param {unknown} input - Partial fields to update.
 * @returns {Partial<{ title: string, description: string, dueDate: Date, priority: 'low' | 'medium' | 'high', completed: boolean }>} Validated update payload.
 * @throws {Error} When validation fails or payload is empty.
 */
export function validateUpdateTaskInput(input) {
  const result = updateTaskSchema.safeParse(input);
  if (!result.success) {
    throw new Error(
      result.error.issues[0]?.message ?? TASK_MESSAGES.genericError
    );
  }
  return result.data;
}
