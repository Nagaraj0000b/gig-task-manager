import assert from 'node:assert/strict';
import test from 'node:test';
import {
  filterTasks,
  getTaskCounts,
  getVisibleTasks,
  sortTasks,
} from '../src/utils/taskFilters.js';

const sampleTasks = [
  {
    id: 'later-high-done',
    title: 'Later High Done',
    dueDate: new Date(2026, 11, 25, 12, 0, 0),
    priority: 'high',
    completed: true,
    createdAt: new Date(2026, 11, 18, 9, 0, 0),
  },
  {
    id: 'same-day-low',
    title: 'Same Day Low',
    dueDate: new Date(2026, 11, 20, 12, 0, 0),
    priority: 'low',
    completed: false,
    createdAt: new Date(2026, 11, 18, 8, 0, 0),
  },
  {
    id: 'same-day-high-newer',
    title: 'Same Day High Newer',
    dueDate: new Date(2026, 11, 20, 12, 0, 0),
    priority: 'high',
    completed: false,
    createdAt: new Date(2026, 11, 18, 11, 0, 0),
  },
  {
    id: 'same-day-high-older',
    title: 'Same Day High Older',
    dueDate: new Date(2026, 11, 20, 12, 0, 0),
    priority: 'high',
    completed: false,
    createdAt: new Date(2026, 11, 18, 10, 0, 0),
  },
  {
    id: 'same-day-medium',
    title: 'Same Day Medium',
    dueDate: new Date(2026, 11, 20, 12, 0, 0),
    priority: 'medium',
    completed: true,
    createdAt: new Date(2026, 11, 18, 7, 0, 0),
  },
];

test('sortTasks orders by dueDate ASC, then high -> medium -> low, then createdAt ASC without mutating input', () => {
  const originalOrder = sampleTasks.map((t) => t.id);
  const sorted = sortTasks(sampleTasks);

  assert.deepEqual(
    sorted.map((t) => t.id),
    [
      'same-day-high-older',
      'same-day-high-newer',
      'same-day-medium',
      'same-day-low',
      'later-high-done',
    ]
  );
  // Input array must remain untouched.
  assert.deepEqual(
    sampleTasks.map((t) => t.id),
    originalOrder
  );
});

test('sortTasks safely places tasks with missing or null dueDate at the end', () => {
  const withMissing = [
    { id: 'no-date', dueDate: null, priority: 'high', createdAt: new Date(2026, 11, 1) },
    { id: 'has-date', dueDate: new Date(2026, 11, 22), priority: 'low', createdAt: new Date(2026, 11, 2) },
  ];
  assert.deepEqual(
    sortTasks(withMissing).map((t) => t.id),
    ['has-date', 'no-date']
  );
});

test('filterTasks filters by priority, by status, and by both combined', () => {
  assert.equal(filterTasks(sampleTasks, { priorityFilter: 'all', statusFilter: 'all' }).length, 5);
  assert.deepEqual(
    filterTasks(sampleTasks, { priorityFilter: 'high' }).map((t) => t.id),
    ['later-high-done', 'same-day-high-newer', 'same-day-high-older']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { statusFilter: 'completed' }).map((t) => t.id),
    ['later-high-done', 'same-day-medium']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { priorityFilter: 'high', statusFilter: 'incomplete' }).map((t) => t.id),
    ['same-day-high-newer', 'same-day-high-older']
  );
  assert.deepEqual(
    filterTasks(sampleTasks, { priorityFilter: 'low', statusFilter: 'completed' }),
    []
  );
});

test('getVisibleTasks combines filtering and deterministic sorting', () => {
  const visible = getVisibleTasks(sampleTasks, {
    priorityFilter: 'high',
    statusFilter: 'all',
  });
  assert.deepEqual(
    visible.map((t) => t.id),
    ['same-day-high-older', 'same-day-high-newer', 'later-high-done']
  );
});

test('getTaskCounts computes accurate total, completed, incomplete, highPriorityPending, and completionRate', () => {
  assert.deepEqual(getTaskCounts(sampleTasks), {
    total: 5,
    completed: 2,
    incomplete: 3,
    highPriorityPending: 2,
    completionRate: 0.4,
  });
  assert.deepEqual(getTaskCounts([]), {
    total: 0,
    completed: 0,
    incomplete: 0,
    highPriorityPending: 0,
    completionRate: 0,
  });
});
