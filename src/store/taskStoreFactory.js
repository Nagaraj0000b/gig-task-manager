import { create } from 'zustand';
import {
  TASK_FILTER_ALL,
  TASK_MESSAGES,
  TASK_PRIORITY_FILTERS,
  TASK_STATUS_FILTERS,
  TASK_STATUS_FILTER_VALUES,
} from '../constants/tasks.js';

const INITIAL_TASK_STATE = {
  tasks: [],
  loading: false,
  submitting: false,
  error: '',
  statusMessage: '',
  priorityFilter: TASK_FILTER_ALL,
  statusFilter: TASK_STATUS_FILTERS.ALL,
};

/**
 * Creates a Zustand v5 task store wired to an injected task service implementation.
 * Separating the factory from the Firebase-backed singleton keeps the store
 * 100% unit-testable in Node without React Native or network dependencies.
 *
 * @param {{
 *   subscribeToUserTasks: Function,
 *   createTask: Function,
 *   updateTask: Function,
 *   toggleTaskCompletion: Function,
 *   deleteTask: Function,
 *   getTaskErrorMessage: Function,
 * }} taskService - Task persistence service implementation.
 * @returns {import('zustand').UseBoundStore<import('zustand').StoreApi<any>>} Zustand store hook.
 */
export function createTaskStore(taskService) {
  return create((set) => ({
    ...INITIAL_TASK_STATE,

    /** Clears transient error and status banners. */
    clearFeedback: () => set({ error: '', statusMessage: '' }),

    /** Resets tasks, filters, and banners (called on sign-out). */
    resetTasks: () => set({ ...INITIAL_TASK_STATE }),

    /**
     * Updates the active priority filter if valid.
     *
     * @param {string} priorityFilter - `'all' | 'high' | 'medium' | 'low'`.
     */
    setPriorityFilter: (priorityFilter) => {
      if (TASK_PRIORITY_FILTERS.includes(priorityFilter)) {
        set({ priorityFilter });
      }
    },

    /**
     * Updates the active completion status filter if valid.
     *
     * @param {string} statusFilter - `'all' | 'incomplete' | 'completed'`.
     */
    setStatusFilter: (statusFilter) => {
      if (TASK_STATUS_FILTER_VALUES.includes(statusFilter)) {
        set({ statusFilter });
      }
    },

    /** Resets both priority and status filters back to `'all'`. */
    resetFilters: () =>
      set({
        priorityFilter: TASK_FILTER_ALL,
        statusFilter: TASK_STATUS_FILTERS.ALL,
      }),

    /**
     * Subscribes to the signed-in user's real-time Firestore tasks stream.
     *
     * @param {string} uid - Authenticated user UID.
     * @returns {() => void} Unsubscribe function for cleanup.
     */
    startTasksListener: (uid) => {
      set({ loading: true, error: '' });
      return taskService.subscribeToUserTasks(
        uid,
        (tasks) => set({ tasks, loading: false }),
        (err) =>
          set({
            error: taskService.getTaskErrorMessage(err),
            loading: false,
          })
      );
    },

    /**
     * Creates a new task in Firestore.
     *
     * @param {string} uid - Authenticated user UID.
     * @param {{ title: string, description?: string, dueDate: Date | string, priority: string }} taskInput - Task fields.
     * @returns {Promise<boolean>} True if created successfully.
     */
    addTask: async (uid, taskInput) => {
      set({ error: '', statusMessage: '', submitting: true });
      try {
        await taskService.createTask(uid, taskInput);
        set({ statusMessage: TASK_MESSAGES.created });
        return true;
      } catch (err) {
        set({ error: taskService.getTaskErrorMessage(err) });
        return false;
      } finally {
        set({ submitting: false });
      }
    },

    /**
     * Updates an existing task in Firestore.
     *
     * @param {string} uid - Authenticated user UID.
     * @param {string} taskId - Firestore task document ID.
     * @param {object} updates - Partial task updates.
     * @returns {Promise<boolean>} True if updated successfully.
     */
    editTask: async (uid, taskId, updates) => {
      set({ error: '', statusMessage: '', submitting: true });
      try {
        await taskService.updateTask(uid, taskId, updates);
        set({ statusMessage: TASK_MESSAGES.updated });
        return true;
      } catch (err) {
        set({ error: taskService.getTaskErrorMessage(err) });
        return false;
      } finally {
        set({ submitting: false });
      }
    },

    /**
     * Toggles a task's completion status in Firestore.
     *
     * @param {string} uid - Authenticated user UID.
     * @param {string} taskId - Firestore task document ID.
     * @param {boolean} completed - Desired completion flag.
     * @returns {Promise<boolean>} True if updated successfully.
     */
    toggleTask: async (uid, taskId, completed) => {
      set({ error: '', statusMessage: '', submitting: true });
      try {
        await taskService.toggleTaskCompletion(uid, taskId, completed);
        set({
          statusMessage: completed
            ? TASK_MESSAGES.markedComplete
            : TASK_MESSAGES.markedIncomplete,
        });
        return true;
      } catch (err) {
        set({ error: taskService.getTaskErrorMessage(err) });
        return false;
      } finally {
        set({ submitting: false });
      }
    },

    /**
     * Deletes a task from Firestore.
     *
     * @param {string} uid - Authenticated user UID.
     * @param {string} taskId - Firestore task document ID.
     * @returns {Promise<boolean>} True if deleted successfully.
     */
    removeTask: async (uid, taskId) => {
      set({ error: '', statusMessage: '', submitting: true });
      try {
        await taskService.deleteTask(uid, taskId);
        set({ statusMessage: TASK_MESSAGES.deleted });
        return true;
      } catch (err) {
        set({ error: taskService.getTaskErrorMessage(err) });
        return false;
      } finally {
        set({ submitting: false });
      }
    },
  }));
}
