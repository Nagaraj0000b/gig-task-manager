import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addCalendarDays,
  formatDisplayDate,
  getQuickPickDates,
  isTaskOverdue,
} from '../src/utils/dateHelpers.js';

test('getQuickPickDates generates Today, Tomorrow, +3 Days, and Next Week accurately', () => {
  const base = new Date(2026, 11, 19, 12, 0, 0);
  const picks = getQuickPickDates(base);

  assert.equal(picks.length, 4);
  assert.deepEqual(
    picks.map((p) => [p.key, p.iso]),
    [
      ['today', '2026-12-19'],
      ['tomorrow', '2026-12-20'],
      ['in3days', '2026-12-22'],
      ['nextWeek', '2026-12-26'],
    ]
  );
});

test('isTaskOverdue flags past incomplete tasks and ignores today, future, and completed tasks', () => {
  const today = new Date(2026, 11, 19, 15, 0, 0);
  const yesterday = addCalendarDays(today, -1);
  const tomorrow = addCalendarDays(today, 1);

  assert.equal(isTaskOverdue(yesterday, false, today), true);
  assert.equal(isTaskOverdue(yesterday, true, today), false);
  assert.equal(isTaskOverdue(today, false, today), false);
  assert.equal(isTaskOverdue(tomorrow, false, today), false);
  assert.equal(isTaskOverdue(null, false, today), false);
});

test('formatDisplayDate handles valid and invalid dates cleanly', () => {
  const formatted = formatDisplayDate(new Date(2026, 11, 20, 12, 0, 0));
  assert.match(formatted, /20.*Dec.*2026/);
  assert.equal(formatDisplayDate(null), 'No date');
});
