import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  FIRESTORE_COLLECTIONS,
  TASK_ERROR_MAP,
  TASK_FIELDS,
  TASK_MESSAGES,
} from '../constants/tasks';
import {
  validateCreateTaskInput,
  validateUpdateTaskInput,
} from '../utils/taskSchemas';
import { db, firebaseConfigMessage } from './firebase';

/**
 * Ensures Cloud Firestore has been initialized before running a DB operation.
 *
 * @returns {import('firebase/firestore').Firestore} Initialized Firestore instance.
 * @throws {Error} When `.env.local` is missing or still using placeholder values.
 */
function requireDb() {
  if (!db) {
    throw new Error(firebaseConfigMessage);
  }
  return db;
}

/**
 * Validates a user UID and returns the Firestore reference to `users/{uid}/tasks`.
 *
 * @param {string} uid - Authenticated Firebase Auth user ID.
 * @returns {import('firebase/firestore').CollectionReference} Per-user tasks collection reference.
 * @throws {Error} If `uid` is missing or blank.
 */
function getUserTasksCollection(uid) {
  if (typeof uid !== 'string' || uid.trim().length === 0) {
    throw new Error(TASK_MESSAGES.missingUserId);
  }
  return collection(
    requireDb(),
    FIRESTORE_COLLECTIONS.USERS,
    uid.trim(),
    FIRESTORE_COLLECTIONS.TASKS
  );
}

/**
 * Validates `uid` and `taskId` and returns the document reference `users/{uid}/tasks/{taskId}`.
 *
 * @param {string} uid - Authenticated Firebase Auth user ID.
 * @param {string} taskId - Firestore task document ID.
 * @returns {import('firebase/firestore').DocumentReference} Task document reference.
 * @throws {Error} If either `uid` or `taskId` is missing or blank.
 */
function getUserTaskDocRef(uid, taskId) {
  if (typeof taskId !== 'string' || taskId.trim().length === 0) {
    throw new Error(TASK_MESSAGES.missingTaskId);
  }
  return doc(getUserTasksCollection(uid), taskId.trim());
}

/**
 * Safely converts a Firestore Timestamp (or Date) into a JS Date.
 * Returns null while a local `serverTimestamp()` write is still pending server resolution.
 *
 * @param {unknown} value - Firestore Timestamp, Date, or null/undefined.
 * @returns {Date | null} Converted JS Date or null.
 */
function toJsDate(value) {
  if (value && typeof value === 'object' && typeof value.toDate === 'function') {
    return value.toDate();
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  return null;
}

/**
 * Serializes a Firestore task document snapshot into a plain app task object.
 * The document ID lives in the Firestore path (`docSnap.id`) and is attached here
 * as `id` for UI keys and update/delete calls.
 *
 * @param {import('firebase/firestore').QueryDocumentSnapshot} docSnap - Firestore document snapshot.
 * @returns {{
 *   id: string,
 *   title: string,
 *   description: string,
 *   dueDate: Date | null,
 *   priority: 'low' | 'medium' | 'high',
 *   completed: boolean,
 *   createdAt: Date | null,
 *   updatedAt: Date | null,
 * }} Plain task model.
 */
function serializeTaskDocument(docSnap) {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    title: data.title ?? '',
    description: data.description ?? '',
    dueDate: toJsDate(data.dueDate),
    priority: data.priority,
    completed: Boolean(data.completed),
    createdAt: toJsDate(data.createdAt),
    updatedAt: toJsDate(data.updatedAt),
  };
}

/**
 * Maps Firestore error codes to concise, user-friendly messages.
 *
 * @param {unknown} error - Error thrown by Firestore or Zod validation.
 * @returns {string} Readable error message safe to display in the UI.
 */
export function getTaskErrorMessage(error) {
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : '';
  const normalizedCode = rawCode.replace(/^firestore\//, '');

  if (normalizedCode && normalizedCode in TASK_ERROR_MAP) {
    return TASK_ERROR_MAP[normalizedCode];
  }

  return error instanceof Error ? error.message : TASK_MESSAGES.genericError;
}

/**
 * Creates a new task under `users/{uid}/tasks/{taskId}`.
 * Stores exactly the 7 schema fields enforced by `firestore.rules` (the auto-generated
 * `taskId` lives in the document path, never inside the document payload).
 *
 * @param {string} uid - Authenticated user ID.
 * @param {{ title: string, description?: string, dueDate: Date | string, priority: 'low' | 'medium' | 'high' }} taskInput - Task fields.
 * @returns {Promise<string>} Auto-generated Firestore document ID.
 * @throws {Error} On validation failure or Firestore write error.
 */
export async function createTask(uid, taskInput) {
  const valid = validateCreateTaskInput(taskInput);
  const tasksRef = getUserTasksCollection(uid);

  const docRef = await addDoc(tasksRef, {
    title: valid.title,
    description: valid.description,
    dueDate: Timestamp.fromDate(valid.dueDate),
    priority: valid.priority,
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Subscribes in real time to a user's tasks, sorted by `dueDate` ascending (earliest first).
 * Filtering by priority and status is intentionally performed client-side so this query
 * never requires a Firestore composite index.
 *
 * @param {string} uid - Authenticated user ID.
 * @param {(tasks: Array<ReturnType<typeof serializeTaskDocument>>) => void} onTasks - Callback receiving sorted tasks.
 * @param {(error: Error) => void} [onError] - Optional error callback for snapshot listener failures.
 * @returns {() => void} Unsubscribe function to clean up the listener.
 */
export function subscribeToUserTasks(uid, onTasks, onError) {
  const tasksRef = getUserTasksCollection(uid);
  const sortedQuery = query(tasksRef, orderBy(TASK_FIELDS.DUE_DATE, 'asc'));

  return onSnapshot(
    sortedQuery,
    (snapshot) => {
      const tasks = snapshot.docs.map(serializeTaskDocument);
      onTasks(tasks);
    },
    (err) => {
      if (typeof onError === 'function') {
        onError(new Error(getTaskErrorMessage(err)));
      }
    }
  );
}

/**
 * Updates one or more fields of an existing task under `users/{uid}/tasks/{taskId}`.
 * Preserves `createdAt` immutability and refreshes `updatedAt` with `serverTimestamp()`.
 *
 * @param {string} uid - Authenticated user ID.
 * @param {string} taskId - Firestore task document ID.
 * @param {Partial<{ title: string, description: string, dueDate: Date | string, priority: 'low' | 'medium' | 'high', completed: boolean }>} updates - Fields to change.
 * @returns {Promise<void>} Resolves once Firestore commits the update.
 * @throws {Error} On validation failure or Firestore write error.
 */
export async function updateTask(uid, taskId, updates) {
  const valid = validateUpdateTaskInput(updates);
  const taskRef = getUserTaskDocRef(uid, taskId);

  const payload = {
    updatedAt: serverTimestamp(),
  };

  if (valid.title !== undefined) {
    payload.title = valid.title;
  }
  if (valid.description !== undefined) {
    payload.description = valid.description;
  }
  if (valid.dueDate !== undefined) {
    payload.dueDate = Timestamp.fromDate(valid.dueDate);
  }
  if (valid.priority !== undefined) {
    payload.priority = valid.priority;
  }
  if (valid.completed !== undefined) {
    payload.completed = valid.completed;
  }

  await updateDoc(taskRef, payload);
}

/**
 * Toggles a task's completion status (`completed: true | false`).
 *
 * @param {string} uid - Authenticated user ID.
 * @param {string} taskId - Firestore task document ID.
 * @param {boolean} completed - Desired completion flag.
 * @returns {Promise<void>} Resolves once Firestore commits the update.
 */
export async function toggleTaskCompletion(uid, taskId, completed) {
  return updateTask(uid, taskId, { completed });
}

/**
 * Permanently deletes a task document under `users/{uid}/tasks/{taskId}`.
 *
 * @param {string} uid - Authenticated user ID.
 * @param {string} taskId - Firestore task document ID.
 * @returns {Promise<void>} Resolves once the document is deleted.
 */
export async function deleteTask(uid, taskId) {
  const taskRef = getUserTaskDocRef(uid, taskId);
  await deleteDoc(taskRef);
}
