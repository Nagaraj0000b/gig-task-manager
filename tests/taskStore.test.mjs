import assert from 'node:assert/strict';
import test from 'node:test';
import { TASK_MESSAGES } from '../src/constants/tasks.js';
import { createTaskStore } from '../src/store/taskStoreFactory.js';

function createMockTaskService(overrides = {}) {
  return {
    subscribeToUserTasks: (_uid, onTasks) => {
      onTasks([
        {
          id: 't1',
          title: 'Demo Task',
          priority: 'high',
          completed: false,
          dueDate: new Date(2026, 11, 20),
          createdAt: new Date(2026, 11, 18),
        },
      ]);
      return () => {};
    },
    createTask: async () => 'new-id',
    updateTask: async () => {},
    toggleTaskCompletion: async () => {},
    deleteTask: async () => {},
    getTaskErrorMessage: (err) => (err instanceof Error ? err.message : 'Error'),
    ...overrides,
  };
}

test('useTaskStore manages filter setters, ignores invalid values, and resets filters', () => {
  const store = createTaskStore(createMockTaskService());

  assert.equal(store.getState().priorityFilter, 'all');
  assert.equal(store.getState().statusFilter, 'all');

  store.getState().setPriorityFilter('high');
  store.getState().setStatusFilter('completed');
  assert.equal(store.getState().priorityFilter, 'high');
  assert.equal(store.getState().statusFilter, 'completed');

  // Invalid filter values must be ignored.
  store.getState().setPriorityFilter('urgent');
  store.getState().setStatusFilter('archived');
  assert.equal(store.getState().priorityFilter, 'high');
  assert.equal(store.getState().statusFilter, 'completed');

  store.getState().resetFilters();
  assert.equal(store.getState().priorityFilter, 'all');
  assert.equal(store.getState().statusFilter, 'all');
});

test('useTaskStore syncs tasks from listener and clears state on resetTasks', () => {
  const store = createTaskStore(createMockTaskService());
  const unsubscribe = store.getState().startTasksListener('uid-123');

  assert.equal(store.getState().loading, false);
  assert.equal(store.getState().tasks.length, 1);
  assert.equal(store.getState().tasks[0].id, 't1');

  store.getState().setPriorityFilter('low');
  store.getState().resetTasks();
  assert.deepEqual(store.getState().tasks, []);
  assert.equal(store.getState().priorityFilter, 'all');
  unsubscribe();
});

test('useTaskStore CRUD actions set success messages and capture service errors cleanly', async () => {
  const store = createTaskStore(createMockTaskService());

  assert.equal(await store.getState().addTask('u1', { title: 'A' }), true);
  assert.equal(store.getState().statusMessage, TASK_MESSAGES.created);

  assert.equal(await store.getState().editTask('u1', 't1', { title: 'B' }), true);
  assert.equal(store.getState().statusMessage, TASK_MESSAGES.updated);

  assert.equal(await store.getState().toggleTask('u1', 't1', true), true);
  assert.equal(store.getState().statusMessage, TASK_MESSAGES.markedComplete);

  assert.equal(await store.getState().removeTask('u1', 't1'), true);
  assert.equal(store.getState().statusMessage, TASK_MESSAGES.deleted);

  const failingStore = createTaskStore(
    createMockTaskService({
      createTask: async () => {
        throw new Error(TASK_MESSAGES.titleRequired);
      },
    })
  );
  assert.equal(await failingStore.getState().addTask('u1', { title: '' }), false);
  assert.equal(failingStore.getState().error, TASK_MESSAGES.titleRequired);
  assert.equal(failingStore.getState().submitting, false);
});
