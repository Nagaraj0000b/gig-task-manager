import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Card, Checkbox, IconButton, Text } from 'react-native-paper';
import { TASK_COPY, TASK_PRIORITIES } from '../constants/tasks';
import { COLORS } from '../constants/theme';
import { formatDisplayDate, isTaskOverdue } from '../utils/dateHelpers';
import { COMPACT_MAX_FONT_SCALE } from '../utils/responsive';

const PRIORITY_STYLES = {
  [TASK_PRIORITIES.HIGH]: {
    bg: COLORS.priorityHighBg,
    text: COLORS.priorityHighText,
  },
  [TASK_PRIORITIES.MEDIUM]: {
    bg: COLORS.priorityMediumBg,
    text: COLORS.priorityMediumText,
  },
  [TASK_PRIORITIES.LOW]: {
    bg: COLORS.priorityLowBg,
    text: COLORS.priorityLowText,
  },
};

/**
 * Material Design 3 task card displaying completion checkbox, title, optional
 * description, due date with overdue indicator, semantic priority pill, and
 * edit/delete actions.
 *
 * @param {{
 *   task: { id: string, title: string, description?: string, dueDate?: Date | null, priority: string, completed: boolean },
 *   disabled?: boolean,
 *   onToggleComplete: (task: any) => void,
 *   onEdit: (task: any) => void,
 *   onRequestDelete: (task: any) => void,
 * }} props - Card props.
 * @returns {import('react').ReactElement} Material task card.
 */
export default function TaskCard({
  task,
  disabled = false,
  onToggleComplete,
  onEdit,
  onRequestDelete,
}) {
  const priorityTone =
    PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES[TASK_PRIORITIES.MEDIUM];
  const overdue = isTaskOverdue(task.dueDate, task.completed);

  return (
    <Card style={[styles.card, task.completed && styles.cardCompleted]} mode="elevated">
      <View style={styles.row}>
        <View style={styles.checkboxWrap}>
          <Checkbox
            status={task.completed ? 'checked' : 'unchecked'}
            onPress={() => onToggleComplete(task)}
            disabled={disabled}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text
              variant="titleMedium"
              style={[styles.title, task.completed && styles.titleDone]}
              numberOfLines={2}
            >
              {task.title}
            </Text>
            <View
              style={[
                styles.priorityBadge,
                { backgroundColor: priorityTone.bg },
              ]}
            >
              <Text
                variant="labelSmall"
                numberOfLines={1}
                maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
                style={[styles.priorityText, { color: priorityTone.text }]}
              >
                {TASK_COPY.priorityLabels[task.priority] ?? task.priority}
              </Text>
            </View>
          </View>

          {task.description ? (
            <Text
              variant="bodySmall"
              style={styles.description}
              numberOfLines={2}
            >
              {task.description}
            </Text>
          ) : null}

          <View style={styles.metaRow}>
            <View style={styles.dateGroup}>
              <MaterialCommunityIcons
                name="calendar-clock"
                size={14}
                color={overdue ? COLORS.overdueText : COLORS.textSecondary}
              />
              <Text
                variant="labelMedium"
                style={[styles.dateText, overdue && styles.overdueText]}
              >
                {formatDisplayDate(task.dueDate)}
              </Text>
              {overdue ? (
                <View style={styles.overduePill}>
                  <Text
                    variant="labelSmall"
                    numberOfLines={1}
                    maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
                    style={styles.overduePillText}
                  >
                    {TASK_COPY.overdueBadge}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.actions}>
              <IconButton
                icon="pencil-outline"
                size={18}
                iconColor={COLORS.textSecondary}
                onPress={() => onEdit(task)}
                disabled={disabled}
                accessibilityLabel={`${TASK_COPY.editButton} ${task.title}`}
                style={styles.iconBtn}
              />
              <IconButton
                icon="trash-can-outline"
                size={18}
                iconColor={COLORS.danger}
                onPress={() => onRequestDelete(task)}
                disabled={disabled}
                accessibilityLabel={`${TASK_COPY.deleteButton} ${task.title}`}
                style={styles.iconBtn}
              />
            </View>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginBottom: 10,
  },
  cardCompleted: {
    opacity: 0.78,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingRight: 8,
    paddingLeft: 4,
  },
  checkboxWrap: {
    paddingTop: 2,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
  },
  priorityBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  priorityText: {
    fontWeight: '700',
  },
  description: {
    color: COLORS.textBody,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  dateGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
    flex: 1,
  },
  dateText: {
    color: COLORS.textSecondary,
  },
  overdueText: {
    color: COLORS.overdueText,
    fontWeight: '700',
  },
  overduePill: {
    backgroundColor: COLORS.overdueBg,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  overduePillText: {
    color: COLORS.overdueText,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    margin: 0,
  },
});
