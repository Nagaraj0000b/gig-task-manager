import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View, useWindowDimensions } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Button,
  Dialog,
  FAB,
  Portal,
  RadioButton,
  Snackbar,
  Text,
} from 'react-native-paper';
import TaskCard from '../components/TaskCard';
import TaskFilterBar from '../components/TaskFilterBar';
import { ROUTES } from '../constants/routes';
import {
  TASK_COPY,
  TASK_FILTER_ALL,
  TASK_PRIORITY_FILTERS,
} from '../constants/tasks';
import { COLORS } from '../constants/theme';
import { useAuthStore } from '../store/useAuthStore';
import { useTaskStore } from '../store/useTaskStore';
import {
  COMPACT_MAX_FONT_SCALE,
  getHorizontalPadding,
} from '../utils/responsive';
import { getTaskCounts, getVisibleTasks } from '../utils/taskFilters';

/**
 * Primary Material Design 3 Task List screen displaying real-time Firestore
 * tasks sorted by due date (earliest first), compact Status tabs, a header
 * Priority Filter modal, completion toggle, edit navigation, delete confirmation
 * dialog, and Add FAB.
 *
 * @param {{ navigation: { navigate: (route: string, params?: object) => void } }} props - Navigation props.
 * @returns {import('react').ReactElement} Task list screen.
 */
export default function TaskListScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const horizontalPadding = getHorizontalPadding(width);

  const user = useAuthStore((state) => state.user);

  const tasks = useTaskStore((state) => state.tasks);
  const loading = useTaskStore((state) => state.loading);
  const submitting = useTaskStore((state) => state.submitting);
  const error = useTaskStore((state) => state.error);
  const statusMessage = useTaskStore((state) => state.statusMessage);
  const priorityFilter = useTaskStore((state) => state.priorityFilter);
  const statusFilter = useTaskStore((state) => state.statusFilter);

  const setPriorityFilter = useTaskStore((state) => state.setPriorityFilter);
  const setStatusFilter = useTaskStore((state) => state.setStatusFilter);
  const resetFilters = useTaskStore((state) => state.resetFilters);
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const removeTask = useTaskStore((state) => state.removeTask);
  const clearFeedback = useTaskStore((state) => state.clearFeedback);

  const [pendingDeleteTask, setPendingDeleteTask] = useState(null);
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const visibleTasks = useMemo(
    () => getVisibleTasks(tasks, { priorityFilter, statusFilter }),
    [tasks, priorityFilter, statusFilter]
  );

  const counts = useMemo(() => getTaskCounts(tasks), [tasks]);
  const hasPriorityFilter = priorityFilter !== TASK_FILTER_ALL;

  /** Opens TaskFormScreen in create mode. */
  function handleOpenCreate() {
    clearFeedback();
    navigation.navigate(ROUTES.TASK_FORM);
  }

  /**
   * Opens TaskFormScreen for editing the selected task by passing only its
   * serializable `taskId` (avoids non-serializable Date instances in nav state).
   *
   * @param {{ id: string }} task - Selected task object.
   */
  function handleOpenEdit(task) {
    clearFeedback();
    navigation.navigate(ROUTES.TASK_FORM, { taskId: task.id });
  }

  /**
   * Toggles a task's completion status in Firestore.
   *
   * @param {{ id: string, completed: boolean }} task - Target task.
   */
  function handleToggleComplete(task) {
    if (!user?.uid) {
      return;
    }
    toggleTask(user.uid, task.id, !task.completed);
  }

  /**
   * Applies a priority filter choice and closes the filter modal.
   *
   * @param {string} level - `'all' | 'high' | 'medium' | 'low'`.
   */
  function handleSelectPriority(level) {
    setPriorityFilter(level);
    setFilterModalVisible(false);
  }

  /** Confirms and executes deletion of the queued task. */
  async function handleConfirmDelete() {
    if (!user?.uid || !pendingDeleteTask) {
      setPendingDeleteTask(null);
      return;
    }
    const targetId = pendingDeleteTask.id;
    setPendingDeleteTask(null);
    await removeTask(user.uid, targetId);
  }

  return (
    <View style={styles.screen}>
      <Appbar.Header elevated style={styles.header}>
        <View
          style={[styles.headerContent, { paddingLeft: horizontalPadding }]}
        >
          <Text
            variant="titleLarge"
            numberOfLines={1}
            maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
            style={styles.headerTitle}
          >
            {TASK_COPY.screenTitle}
          </Text>
          <Text
            variant="labelMedium"
            numberOfLines={1}
            maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
            style={styles.headerSubtitle}
          >
            {counts.incomplete} pending • {counts.completed} done
          </Text>
        </View>
        <View style={styles.filterActionWrap}>
          <Appbar.Action
            icon={hasPriorityFilter ? 'filter-check' : 'filter-variant'}
            iconColor={
              hasPriorityFilter ? COLORS.primary : COLORS.textSecondary
            }
            onPress={() => setFilterModalVisible(true)}
            accessibilityLabel={TASK_COPY.filterButtonLabel}
          />
          {hasPriorityFilter ? <View style={styles.activeDot} /> : null}
        </View>
      </Appbar.Header>

      <TaskFilterBar
        priorityFilter={priorityFilter}
        statusFilter={statusFilter}
        visibleCount={visibleTasks.length}
        totalCount={counts.total}
        onSelectStatus={setStatusFilter}
        onClearPriority={() => setPriorityFilter(TASK_FILTER_ALL)}
        onOpenPriorityPicker={() => setFilterModalVisible(true)}
      />

      {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

      {loading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text variant="bodyMedium" style={styles.mutedText}>
            {TASK_COPY.loadingTasks}
          </Text>
        </View>
      ) : tasks.length === 0 ? (
        <View style={styles.centeredState}>
          <MaterialCommunityIcons
            name="clipboard-check-outline"
            size={48}
            color={COLORS.placeholder}
          />
          <Text variant="titleMedium" style={styles.emptyTitle}>
            {TASK_COPY.emptyTitle}
          </Text>
          <Text variant="bodyMedium" style={styles.emptyBody}>
            {TASK_COPY.emptyTasks}
          </Text>
        </View>
      ) : visibleTasks.length === 0 ? (
        <View style={styles.centeredState}>
          <MaterialCommunityIcons
            name="filter-off-outline"
            size={44}
            color={COLORS.placeholder}
          />
          <Text variant="titleMedium" style={styles.emptyTitle}>
            {TASK_COPY.emptyFilteredTitle}
          </Text>
          <Text variant="bodyMedium" style={styles.emptyBody}>
            {TASK_COPY.emptyFilteredTasks}
          </Text>
          <Button
            mode="outlined"
            onPress={resetFilters}
            style={styles.resetBtn}
          >
            {TASK_COPY.resetFiltersButton}
          </Button>
        </View>
      ) : (
        <FlatList
          data={visibleTasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingHorizontal: horizontalPadding },
          ]}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              disabled={submitting}
              onToggleComplete={handleToggleComplete}
              onEdit={handleOpenEdit}
              onRequestDelete={setPendingDeleteTask}
            />
          )}
        />
      )}

      <FAB
        icon="plus"
        onPress={handleOpenCreate}
        style={styles.fab}
        color={COLORS.surface}
        accessibilityLabel={TASK_COPY.addButton}
      />

      <Portal>
        <Dialog
          visible={filterModalVisible}
          onDismiss={() => setFilterModalVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title>{TASK_COPY.filterPriorityLabel}</Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <RadioButton.Group
              value={priorityFilter}
              onValueChange={handleSelectPriority}
            >
              {TASK_PRIORITY_FILTERS.map((level) => (
                <RadioButton.Item
                  key={level}
                  label={TASK_COPY.priorityLabels[level]}
                  value={level}
                  color={COLORS.primary}
                  labelStyle={styles.radioLabel}
                />
              ))}
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            {hasPriorityFilter ? (
              <Button onPress={() => handleSelectPriority(TASK_FILTER_ALL)}>
                {TASK_COPY.clearFilterLabel}
              </Button>
            ) : null}
            <Button onPress={() => setFilterModalVisible(false)}>
              {TASK_COPY.applyFilterButton}
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog
          visible={Boolean(pendingDeleteTask)}
          onDismiss={() => setPendingDeleteTask(null)}
          style={styles.dialog}
        >
          <Dialog.Title>{TASK_COPY.deleteDialogTitle}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              {pendingDeleteTask
                ? `"${pendingDeleteTask.title}" — ${TASK_COPY.deleteDialogBody}`
                : TASK_COPY.deleteDialogBody}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setPendingDeleteTask(null)}>
              {TASK_COPY.cancelButton}
            </Button>
            <Button textColor={COLORS.danger} onPress={handleConfirmDelete}>
              {TASK_COPY.deleteButton}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar
        visible={Boolean(statusMessage)}
        onDismiss={clearFeedback}
        duration={2500}
      >
        {statusMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.surface,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    color: COLORS.textSecondary,
  },
  filterActionWrap: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  errorBanner: {
    backgroundColor: COLORS.errorBg,
    color: COLORS.errorText,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.errorBorder,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 13,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 8,
  },
  emptyTitle: {
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  emptyBody: {
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  mutedText: {
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  resetBtn: {
    marginTop: 8,
  },
  listContent: {
    paddingTop: 14,
    paddingBottom: 96,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.primary,
  },
  dialog: {
    borderRadius: 20,
    backgroundColor: COLORS.surface,
  },
  dialogContent: {
    paddingHorizontal: 8,
  },
  radioLabel: {
    color: COLORS.textPrimary,
  },
});
