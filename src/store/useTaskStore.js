import * as taskService from '../services/taskService';
import { createTaskStore } from './taskStoreFactory';

/**
 * Shared application Zustand v5 store for tasks, filters, and CRUD actions,
 * backed by Cloud Firestore via `taskService`.
 */
export const useTaskStore = createTaskStore(taskService);
