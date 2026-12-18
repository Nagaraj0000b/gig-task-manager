import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  Appbar,
  Button,
  SegmentedButtons,
  Text,
  TextInput,
} from 'react-native-paper';
import DueDateField from '../components/DueDateField';
import {
  TASK_COPY,
  TASK_PRIORITIES,
  TASK_PRIORITY_VALUES,
} from '../constants/tasks';
import { COLORS } from '../constants/theme';
import { useAuthStore } from '../store/useAuthStore';
import { useTaskStore } from '../store/useTaskStore';
import { formatDueDateInput } from '../utils/taskSchemas';

const PRIORITY_SEGMENTS = TASK_PRIORITY_VALUES.map((level) => ({
  value: level,
  label: TASK_COPY.priorityLabels[level],
}));

/**
 * Material Design 3 Add / Edit Task screen.
 * When `route.params?.taskId` is provided, looks up the task from `useTaskStore`
 * and saves updates; otherwise creates a new task under `users/{uid}/tasks`.
 *
 * @param {{
 *   navigation: { goBack: () => void },
 *   route: { params?: { taskId?: string } },
 * }} props - React Navigation screen props.
 * @returns {import('react').ReactElement} Add / Edit task screen.
 */
export default function TaskFormScreen({ navigation, route }) {
  const taskId = route.params?.taskId ?? null;
  const tasks = useTaskStore((state) => state.tasks);
  const existingTask = taskId
    ? tasks.find((item) => item.id === taskId) ?? null
    : null;
  const isEditing = Boolean(existingTask);

  const user = useAuthStore((state) => state.user);
  const submitting = useTaskStore((state) => state.submitting);
  const error = useTaskStore((state) => state.error);
  const addTask = useTaskStore((state) => state.addTask);
  const editTask = useTaskStore((state) => state.editTask);
  const clearFeedback = useTaskStore((state) => state.clearFeedback);

  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [description, setDescription] = useState(
    existingTask?.description ?? ''
  );
  const [dueDate, setDueDate] = useState(() =>
    formatDueDateInput(existingTask?.dueDate ?? new Date())
  );
  const [priority, setPriority] = useState(
    existingTask?.priority ?? TASK_PRIORITIES.MEDIUM
  );

  useEffect(() => () => clearFeedback(), [clearFeedback]);

  /** Persists the created or edited task and navigates back on success. */
  async function handleSave() {
    if (!user?.uid) {
      return;
    }

    const payload = { title, description, dueDate, priority };
    const ok = isEditing
      ? await editTask(user.uid, existingTask.id, payload)
      : await addTask(user.uid, payload);

    if (ok) {
      navigation.goBack();
    }
  }

  return (
    <View style={styles.screen}>
      <Appbar.Header elevated style={styles.header}>
        <Appbar.BackAction
          onPress={() => navigation.goBack()}
          disabled={submitting}
        />
        <Appbar.Content
          title={isEditing ? TASK_COPY.editTaskHeading : TASK_COPY.addTaskHeading}
          titleStyle={styles.headerTitle}
        />
      </Appbar.Header>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

          <TextInput
            id="task-title"
            mode="outlined"
            label={TASK_COPY.titleLabel}
            placeholder={TASK_COPY.titlePlaceholder}
            value={title}
            onChangeText={setTitle}
            disabled={submitting}
          />

          <TextInput
            id="task-description"
            mode="outlined"
            label={TASK_COPY.descriptionLabel}
            placeholder={TASK_COPY.descriptionPlaceholder}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            disabled={submitting}
          />

          <DueDateField
            value={dueDate}
            onChange={setDueDate}
            disabled={submitting}
          />

          <View style={styles.fieldGroup}>
            <Text variant="labelLarge" style={styles.label}>
              {TASK_COPY.priorityLabel}
            </Text>
            <SegmentedButtons
              value={priority}
              onValueChange={setPriority}
              buttons={PRIORITY_SEGMENTS}
            />
          </View>

          <Button
            mode="contained"
            onPress={handleSave}
            loading={submitting}
            disabled={submitting}
            style={styles.saveButton}
            contentStyle={styles.saveButtonContent}
          >
            {isEditing ? TASK_COPY.saveButton : TASK_COPY.addButton}
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  header: {
    backgroundColor: COLORS.surface,
  },
  headerTitle: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    color: COLORS.textBody,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: COLORS.errorBg,
    color: COLORS.errorText,
    borderWidth: 1,
    borderColor: COLORS.errorBorder,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
  },
  saveButton: {
    marginTop: 8,
    borderRadius: 10,
  },
  saveButtonContent: {
    paddingVertical: 6,
  },
});
