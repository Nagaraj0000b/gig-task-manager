/**
 * Shared task domain constants, Firestore collection names, validation limits,
 * error mappings, and UI copy for Gig Task Manager.
 */

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  TASKS: 'tasks',
};

export const TASK_FIELDS = {
  DUE_DATE: 'dueDate',
};

export const TASK_PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

export const TASK_PRIORITY_VALUES = [
  TASK_PRIORITIES.LOW,
  TASK_PRIORITIES.MEDIUM,
  TASK_PRIORITIES.HIGH,
];

/** Priority rank used to break dueDate ties (higher urgency sorts first). */
export const TASK_PRIORITY_RANK = {
  [TASK_PRIORITIES.HIGH]: 0,
  [TASK_PRIORITIES.MEDIUM]: 1,
  [TASK_PRIORITIES.LOW]: 2,
};

export const TASK_FILTER_ALL = 'all';

export const TASK_PRIORITY_FILTERS = [
  TASK_FILTER_ALL,
  TASK_PRIORITIES.HIGH,
  TASK_PRIORITIES.MEDIUM,
  TASK_PRIORITIES.LOW,
];

export const TASK_STATUS_FILTERS = {
  ALL: TASK_FILTER_ALL,
  INCOMPLETE: 'incomplete',
  COMPLETED: 'completed',
};

export const TASK_STATUS_FILTER_VALUES = [
  TASK_STATUS_FILTERS.ALL,
  TASK_STATUS_FILTERS.INCOMPLETE,
  TASK_STATUS_FILTERS.COMPLETED,
];

export const TASK_LIMITS = {
  TITLE_MAX: 120,
  DESCRIPTION_MAX: 1000,
};

export const TASK_MESSAGES = {
  titleRequired: 'Task title is required.',
  titleTooLong: `Task title must be at most ${TASK_LIMITS.TITLE_MAX} characters.`,
  descriptionTooLong: `Description must be at most ${TASK_LIMITS.DESCRIPTION_MAX} characters.`,
  invalidDueDate: 'Please enter a valid due date (YYYY-MM-DD).',
  invalidPriority: 'Priority must be low, medium, or high.',
  invalidCompleted: 'Completed status must be a boolean.',
  emptyUpdate: 'Provide at least one field to update.',
  missingUserId: 'You must be signed in to manage tasks.',
  missingTaskId: 'Task ID is required.',
  permissionDenied:
    'Permission denied by Firestore rules. Make sure firestore.rules is published in Firebase Console.',
  notFound: 'Task was not found or has already been deleted.',
  unavailable: 'Firestore is temporarily unavailable. Check your connection.',
  unauthenticated: 'Your session expired. Please sign in again.',
  genericError: 'Task operation failed. Please try again.',
  created: 'Task created.',
  updated: 'Task updated.',
  deleted: 'Task deleted.',
  markedComplete: 'Task marked complete.',
  markedIncomplete: 'Task marked incomplete.',
};

/** Maps Firestore error codes to concise user-facing messages. */
export const TASK_ERROR_MAP = {
  'permission-denied': TASK_MESSAGES.permissionDenied,
  'not-found': TASK_MESSAGES.notFound,
  unavailable: TASK_MESSAGES.unavailable,
  unauthenticated: TASK_MESSAGES.unauthenticated,
};

export const TASK_COPY = {
  screenTitle: 'My Tasks',
  sectionHeading: 'Tasks',
  addTaskHeading: 'Add Task',
  editTaskHeading: 'Edit Task',
  titleLabel: 'Title',
  titlePlaceholder: 'e.g. Deliver order to Indiranagar',
  descriptionLabel: 'Description (optional)',
  descriptionPlaceholder: 'Notes, address, or details',
  dueDateLabel: 'Due Date',
  dueDatePlaceholder: 'YYYY-MM-DD',
  pickDateButton: 'Choose Date',
  priorityLabel: 'Priority',
  addButton: 'Add Task',
  saveButton: 'Save Changes',
  cancelButton: 'Cancel',
  cancelEditButton: 'Cancel Edit',
  loadingTasks: 'Loading your tasks...',
  emptyTitle: 'No tasks yet',
  emptyTasks: 'Tap the + button below to add your first gig task.',
  emptyFilteredTitle: 'No matching tasks',
  emptyFilteredTasks: 'Try changing or resetting your active filters.',
  filterPriorityLabel: 'Filter by Priority',
  filterStatusLabel: 'Status',
  filterButtonLabel: 'Priority Filter',
  resetFiltersButton: 'Reset',
  clearFilterLabel: 'Clear',
  applyFilterButton: 'Done',
  deleteDialogTitle: 'Delete Task?',
  deleteDialogBody: 'This task will be permanently removed from your list.',
  overdueBadge: 'Overdue',
  markDone: 'Done',
  markUndo: 'Undo',
  editButton: 'Edit',
  deleteButton: 'Delete',
  statusCompleted: 'Done',
  statusPending: 'Pending',
  priorityLabels: {
    all: 'All Priorities',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
  },
  statusFilterLabels: {
    all: 'All',
    incomplete: 'Pending',
    completed: 'Done',
  },
};
