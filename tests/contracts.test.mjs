import assert from 'node:assert/strict';
import test from 'node:test';
import { AUTH_ERROR_MAP, AUTH_MESSAGES } from '../src/constants/auth.js';
import { TASK_ERROR_MAP, TASK_MESSAGES } from '../src/constants/tasks.js';
import {
  formatDueDateInput,
  parseDueDateInput,
  validateCreateTaskInput,
  validateUpdateTaskInput,
} from '../src/utils/taskSchemas.js';

test('TASK_ERROR_MAP covers all expected Firestore error codes', () => {
  assert.equal(TASK_ERROR_MAP['permission-denied'], TASK_MESSAGES.permissionDenied);
  assert.equal(TASK_ERROR_MAP['not-found'], TASK_MESSAGES.notFound);
  assert.equal(TASK_ERROR_MAP.unavailable, TASK_MESSAGES.unavailable);
  assert.equal(TASK_ERROR_MAP.unauthenticated, TASK_MESSAGES.unauthenticated);
});

test('AUTH_ERROR_MAP covers critical Firebase Auth error codes', () => {
  assert.equal(AUTH_ERROR_MAP['auth/email-already-in-use'], AUTH_MESSAGES.emailInUse);
  assert.equal(AUTH_ERROR_MAP['auth/invalid-credential'], AUTH_MESSAGES.wrongCredentials);
  assert.equal(AUTH_ERROR_MAP['auth/wrong-password'], AUTH_MESSAGES.wrongCredentials);
  assert.equal(AUTH_ERROR_MAP['auth/user-not-found'], AUTH_MESSAGES.wrongCredentials);
  assert.equal(AUTH_ERROR_MAP['auth/too-many-requests'], AUTH_MESSAGES.tooManyRequests);
});

test('validateCreateTaskInput preserves valid Date instances and all 3 priority levels', () => {
  const dueDate = new Date(2026, 11, 20, 12, 0, 0);
  for (const priority of ['low', 'medium', 'high']) {
    const validated = validateCreateTaskInput({
      title: `Task (${priority})`,
      description: '  Some notes  ',
      dueDate,
      priority,
    });
    assert.equal(validated.priority, priority);
    assert.equal(validated.description, 'Some notes');
    assert.equal(formatDueDateInput(validated.dueDate), '2026-12-20');
  }
});

test('validateUpdateTaskInput supports editing dueDate, description, and completed independently', () => {
  const dateUpdate = validateUpdateTaskInput({ dueDate: '2026-12-24' });
  assert.ok(dateUpdate.dueDate instanceof Date);
  assert.equal(formatDueDateInput(dateUpdate.dueDate), '2026-12-24');

  const clearDescription = validateUpdateTaskInput({ description: '   ' });
  assert.deepEqual(clearDescription, { description: '' });

  const invalidCompleted = () => validateUpdateTaskInput({ completed: 'yes' });
  assert.throws(invalidCompleted, { message: TASK_MESSAGES.invalidCompleted });
});

test('parseDueDateInput handles invalid types safely without throwing', () => {
  assert.equal(parseDueDateInput(null), null);
  assert.equal(parseDueDateInput(undefined), null);
  assert.equal(parseDueDateInput(123456), null);
  assert.equal(parseDueDateInput(new Date('invalid')), null);
  assert.equal(formatDueDateInput(null), '');
});
