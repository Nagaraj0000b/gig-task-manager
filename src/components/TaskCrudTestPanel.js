import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  TASK_COPY,
  TASK_MESSAGES,
  TASK_PRIORITIES,
  TASK_PRIORITY_VALUES,
} from '../constants/tasks';
import { COLORS } from '../constants/theme';
import {
  createTask,
  deleteTask,
  getTaskErrorMessage,
  subscribeToUserTasks,
  toggleTaskCompletion,
  updateTask,
} from '../services/taskService';
import { formatDueDateInput } from '../utils/taskSchemas';

/**
 * Lightweight signed-in panel for verifying Phase 1 Firestore Task CRUD
 * (Create, Real-time Read sorted by dueDate ASC, Edit, Toggle Complete, Delete).
 * Will be replaced by the full Material Design Task screens in Phase 3.
 *
 * @param {{ uid: string }} props - Authenticated user ID.
 * @returns {import('react').ReactElement} CRUD verification panel.
 */
export default function TaskCrudTestPanel({ uid }) {
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(() => formatDueDateInput(new Date()));
  const [priority, setPriority] = useState(TASK_PRIORITIES.MEDIUM);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    setLoadingTasks(true);
    setError('');
    const unsubscribe = subscribeToUserTasks(
      uid,
      (nextTasks) => {
        setTasks(nextTasks);
        setLoadingTasks(false);
      },
      (err) => {
        setError(err.message);
        setLoadingTasks(false);
      }
    );
    return unsubscribe;
  }, [uid]);

  /** Resets the task form fields and exits edit mode. */
  function resetForm() {
    setTitle('');
    setDescription('');
    setDueDate(formatDueDateInput(new Date()));
    setPriority(TASK_PRIORITIES.MEDIUM);
    setEditingTaskId(null);
  }

  /**
   * Executes a task CRUD mutation with shared loading, error, and status handling.
   *
   * @param {() => Promise<void>} action - Async Firestore mutation to run.
   */
  async function runTaskAction(action) {
    setError('');
    setStatusMessage('');
    setSubmitting(true);
    try {
      await action();
    } catch (err) {
      setError(getTaskErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  /** Handles creating a new task or saving edits to an existing task. */
  function handleSaveTask() {
    runTaskAction(async () => {
      if (editingTaskId) {
        await updateTask(uid, editingTaskId, {
          title,
          description,
          dueDate,
          priority,
        });
        resetForm();
        setStatusMessage(TASK_MESSAGES.updated);
      } else {
        await createTask(uid, { title, description, dueDate, priority });
        resetForm();
        setStatusMessage(TASK_MESSAGES.created);
      }
    });
  }

  /**
   * Populates the form with an existing task for editing.
   *
   * @param {{ id: string, title: string, description: string, dueDate: Date | null, priority: string }} task - Task to edit.
   */
  function handleStartEdit(task) {
    setEditingTaskId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setDueDate(formatDueDateInput(task.dueDate ?? new Date()));
    setPriority(task.priority);
    setError('');
    setStatusMessage('');
  }

  /**
   * Toggles a task's completion status in Firestore.
   *
   * @param {{ id: string, completed: boolean }} task - Target task.
   */
  function handleToggleComplete(task) {
    const nextCompleted = !task.completed;
    runTaskAction(async () => {
      await toggleTaskCompletion(uid, task.id, nextCompleted);
      setStatusMessage(
        nextCompleted
          ? TASK_MESSAGES.markedComplete
          : TASK_MESSAGES.markedIncomplete
      );
    });
  }

  /**
   * Deletes a task from Firestore.
   *
   * @param {string} taskId - Firestore document ID to delete.
   */
  function handleDeleteTask(taskId) {
    runTaskAction(async () => {
      await deleteTask(uid, taskId);
      if (editingTaskId === taskId) {
        resetForm();
      }
      setStatusMessage(TASK_MESSAGES.deleted);
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{TASK_COPY.sectionHeading}</Text>

      {error ? <Text style={styles.errorBanner}>{error}</Text> : null}
      {statusMessage ? (
        <Text style={styles.successBanner}>{statusMessage}</Text>
      ) : null}

      <View style={styles.formCard}>
        <Text style={styles.subheading}>
          {editingTaskId ? TASK_COPY.editTaskHeading : TASK_COPY.addTaskHeading}
        </Text>

        <Text style={styles.label}>{TASK_COPY.titleLabel}</Text>
        <TextInput
          id="task-title"
          style={styles.input}
          placeholder={TASK_COPY.titlePlaceholder}
          placeholderTextColor={COLORS.placeholder}
          value={title}
          onChangeText={setTitle}
          editable={!submitting}
        />

        <Text style={styles.label}>{TASK_COPY.descriptionLabel}</Text>
        <TextInput
          id="task-description"
          style={styles.input}
          placeholder={TASK_COPY.descriptionPlaceholder}
          placeholderTextColor={COLORS.placeholder}
          value={description}
          onChangeText={setDescription}
          editable={!submitting}
        />

        <Text style={styles.label}>{TASK_COPY.dueDateLabel}</Text>
        <TextInput
          id="task-due-date"
          style={styles.input}
          placeholder={TASK_COPY.dueDatePlaceholder}
          placeholderTextColor={COLORS.placeholder}
          value={dueDate}
          onChangeText={setDueDate}
          editable={!submitting}
        />

        <Text style={styles.label}>{TASK_COPY.priorityLabel}</Text>
        <View style={styles.priorityRow}>
          {TASK_PRIORITY_VALUES.map((level) => {
            const selected = priority === level;
            return (
              <Pressable
                key={level}
                style={[
                  styles.priorityChip,
                  selected && styles.priorityChipSelected,
                ]}
                onPress={() => setPriority(level)}
                disabled={submitting}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.priorityChipText,
                    selected && styles.priorityChipTextSelected,
                  ]}
                >
                  {TASK_COPY.priorityLabels[level]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.formActions}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              submitting && styles.disabled,
              pressed && styles.pressed,
            ]}
            onPress={handleSaveTask}
            disabled={submitting}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>
              {editingTaskId ? TASK_COPY.saveButton : TASK_COPY.addButton}
            </Text>
          </Pressable>

          {editingTaskId ? (
            <Pressable
              style={styles.secondaryButton}
              onPress={resetForm}
              disabled={submitting}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryButtonText}>
                {TASK_COPY.cancelEditButton}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {loadingTasks ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.mutedText}>{TASK_COPY.loadingTasks}</Text>
        </View>
      ) : tasks.length === 0 ? (
        <Text style={styles.mutedText}>{TASK_COPY.emptyTasks}</Text>
      ) : (
        <View style={styles.list}>
          {tasks.map((task) => (
            <View key={task.id} style={styles.taskItem}>
              <View style={styles.taskHeader}>
                <Text
                  style={[
                    styles.taskTitle,
                    task.completed && styles.taskTitleDone,
                  ]}
                >
                  {task.title}
                </Text>
                <Text style={styles.badge}>
                  {TASK_COPY.priorityLabels[task.priority] ?? task.priority}
                </Text>
              </View>

              {task.description ? (
                <Text style={styles.taskDesc}>{task.description}</Text>
              ) : null}

              <Text style={styles.taskMeta}>
                Due: {formatDueDateInput(task.dueDate)} •{' '}
                {task.completed
                  ? TASK_COPY.statusCompleted
                  : TASK_COPY.statusPending}
              </Text>

              <View style={styles.itemActions}>
                <Pressable
                  style={styles.smallButton}
                  onPress={() => handleToggleComplete(task)}
                  disabled={submitting}
                  accessibilityRole="button"
                >
                  <Text style={styles.smallButtonText}>
                    {task.completed ? TASK_COPY.markUndo : TASK_COPY.markDone}
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.smallButton}
                  onPress={() => handleStartEdit(task)}
                  disabled={submitting}
                  accessibilityRole="button"
                >
                  <Text style={styles.smallButtonText}>
                    {TASK_COPY.editButton}
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.smallDangerButton}
                  onPress={() => handleDeleteTask(task.id)}
                  disabled={submitting}
                  accessibilityRole="button"
                >
                  <Text style={styles.smallDangerText}>
                    {TASK_COPY.deleteButton}
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    gap: 10,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subheading: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  formCard: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textBody,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  priorityChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  priorityChipSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  priorityChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textBody,
  },
  priorityChipTextSelected: {
    color: COLORS.surface,
  },
  formActions: {
    gap: 8,
    marginTop: 6,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  secondaryButtonText: {
    color: COLORS.textBody,
    fontSize: 13,
    fontWeight: '600',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  mutedText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  list: {
    gap: 8,
  },
  taskItem: {
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 10,
    padding: 10,
    backgroundColor: COLORS.surface,
    gap: 4,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  taskTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  taskTitleDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
  },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  taskDesc: {
    fontSize: 13,
    color: COLORS.textBody,
  },
  taskMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  itemActions: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  smallButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
  },
  smallButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textBody,
  },
  smallDangerButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.errorBorder,
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
    backgroundColor: COLORS.errorBg,
  },
  smallDangerText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.errorText,
  },
  errorBanner: {
    backgroundColor: COLORS.errorBg,
    color: COLORS.errorText,
    borderWidth: 1,
    borderColor: COLORS.errorBorder,
    borderRadius: 8,
    padding: 8,
    fontSize: 12,
  },
  successBanner: {
    backgroundColor: COLORS.successBg,
    color: COLORS.successText,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    borderRadius: 8,
    padding: 8,
    fontSize: 12,
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.85,
  },
});
