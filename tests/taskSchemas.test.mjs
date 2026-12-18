import assert from 'node:assert/strict';
import test from 'node:test';
import { TASK_LIMITS, TASK_MESSAGES, TASK_PRIORITIES } from '../src/constants/tasks.js';
import {
  formatDueDateInput,
  parseDueDateInput,
  validateCreateTaskInput,
  validateUpdateTaskInput,
} from '../src/utils/taskSchemas.js';

test('parseDueDateInput parses YYYY-MM-DD cleanly and rejects rollover dates', () => {
  const valid = parseDueDateInput('2026-12-20');
  assert.ok(valid instanceof Date);
  assert.equal(formatDueDateInput(valid), '2026-12-20');

  assert.equal(parseDueDateInput('2026-02-31'), null);
  assert.equal(parseDueDateInput('not-a-date'), null);
  assert.equal(parseDueDateInput(''), null);
});

test('validateCreateTaskInput accepts valid payloads and defaults description', () => {
  const result = validateCreateTaskInput({
    title: '  Deliver package  ',
    dueDate: '2026-12-20',
    priority: TASK_PRIORITIES.HIGH,
  });

  assert.equal(result.title, 'Deliver package');
  assert.equal(result.description, '');
  assert.equal(result.priority, 'high');
  assert.ok(result.dueDate instanceof Date);
  assert.equal(formatDueDateInput(result.dueDate), '2026-12-20');
});

test('validateCreateTaskInput rejects blank title, oversized title, bad date, and bad priority', () => {
  assert.throws(
    () =>
      validateCreateTaskInput({
        title: '   ',
        dueDate: '2026-12-20',
        priority: 'low',
      }),
    { message: TASK_MESSAGES.titleRequired }
  );

  assert.throws(
    () =>
      validateCreateTaskInput({
        title: 'a'.repeat(TASK_LIMITS.TITLE_MAX + 1),
        dueDate: '2026-12-20',
        priority: 'medium',
      }),
    { message: TASK_MESSAGES.titleTooLong }
  );

  assert.throws(
    () =>
      validateCreateTaskInput({
        title: 'Valid title',
        dueDate: '2026-02-30',
        priority: 'medium',
      }),
    { message: TASK_MESSAGES.invalidDueDate }
  );

  assert.throws(
    () =>
      validateCreateTaskInput({
        title: 'Valid title',
        dueDate: '2026-12-20',
        priority: 'urgent',
      }),
    { message: TASK_MESSAGES.invalidPriority }
  );
});

test('validateUpdateTaskInput accepts partial updates and rejects empty payloads', () => {
  const toggleOnly = validateUpdateTaskInput({ completed: true });
  assert.deepEqual(toggleOnly, { completed: true });

  const editTitle = validateUpdateTaskInput({
    title: '  Updated job  ',
    priority: 'low',
  });
  assert.deepEqual(editTitle, { title: 'Updated job', priority: 'low' });

  assert.throws(() => validateUpdateTaskInput({}), {
    message: TASK_MESSAGES.emptyUpdate,
  });
});
