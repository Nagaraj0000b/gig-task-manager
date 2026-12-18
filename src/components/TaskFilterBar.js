import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Chip, SegmentedButtons, Text } from 'react-native-paper';
import {
  TASK_COPY,
  TASK_FILTER_ALL,
  TASK_STATUS_FILTERS,
  TASK_STATUS_FILTER_VALUES,
} from '../constants/tasks';
import { COLORS } from '../constants/theme';
import {
  COMPACT_MAX_FONT_SCALE,
  getHorizontalPadding,
} from '../utils/responsive';

const STATUS_BUTTONS = TASK_STATUS_FILTER_VALUES.map((status) => ({
  value: status,
  label: TASK_COPY.statusFilterLabels[status],
}));

/**
 * Compact, universally responsive filter bar for the Task List screen.
 * Uses a single fluid Status segmented control (`All | Pending | Done`)
 * with zero fixed-width labels so text never wraps on any screen or font.
 * Displays an active dismissible Priority chip only when a priority filter is set.
 *
 * @param {{
 *   priorityFilter: string,
 *   statusFilter: string,
 *   visibleCount: number,
 *   totalCount: number,
 *   onSelectStatus: (status: string) => void,
 *   onClearPriority: () => void,
 *   onOpenPriorityPicker: () => void,
 * }} props - Filter bar props.
 * @returns {import('react').ReactElement} Compact filter bar.
 */
export default function TaskFilterBar({
  priorityFilter,
  statusFilter,
  visibleCount,
  totalCount,
  onSelectStatus,
  onClearPriority,
  onOpenPriorityPicker,
}) {
  const { width } = useWindowDimensions();
  const horizontalPadding = getHorizontalPadding(width);
  const hasPriorityFilter = priorityFilter !== TASK_FILTER_ALL;
  const hasStatusFilter = statusFilter !== TASK_STATUS_FILTERS.ALL;

  return (
    <View style={[styles.container, { paddingHorizontal: horizontalPadding }]}>
      <SegmentedButtons
        value={statusFilter}
        onValueChange={onSelectStatus}
        density="small"
        buttons={STATUS_BUTTONS}
      />

      {hasPriorityFilter || hasStatusFilter ? (
        <View style={styles.activeRow}>
          {hasPriorityFilter ? (
            <Chip
              mode="flat"
              compact
              icon="flag-outline"
              onPress={onOpenPriorityPicker}
              onClose={onClearPriority}
              style={styles.activeChip}
              textStyle={styles.activeChipText}
            >
              {TASK_COPY.priorityLabels[priorityFilter]}
            </Chip>
          ) : null}
          <Text
            variant="labelMedium"
            maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
            style={styles.countText}
          >
            Showing {visibleCount} of {totalCount}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    gap: 8,
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  activeChip: {
    backgroundColor: COLORS.primaryContainer,
  },
  activeChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onPrimaryContainer,
  },
  countText: {
    color: COLORS.textSecondary,
    marginLeft: 'auto',
  },
});
