import { createElement, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';
import { TASK_COPY } from '../constants/tasks';
import { COLORS } from '../constants/theme';
import { getQuickPickDates } from '../utils/dateHelpers';

/**
 * Web-specific due-date selector combining quick-pick chips (`Today`,
 * `Tomorrow`, `+3 Days`, `Next Week`) with a styled native HTML `<input type="date">`.
 * Native Android/iOS builds resolve `DueDateField.js` instead.
 *
 * @param {{
 *   value: string,
 *   onChange: (isoDate: string) => void,
 *   disabled?: boolean,
 * }} props - DueDateField props.
 * @returns {import('react').ReactElement} Web due-date selector.
 */
export default function DueDateField({ value, onChange, disabled = false }) {
  const quickPicks = useMemo(() => getQuickPickDates(), []);

  return (
    <View style={styles.container}>
      <Text variant="labelLarge" style={styles.label}>
        {TASK_COPY.dueDateLabel}
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {quickPicks.map((preset) => {
          const selected = value === preset.iso;
          return (
            <Chip
              key={preset.key}
              selected={selected}
              showSelectedCheck={false}
              mode={selected ? 'flat' : 'outlined'}
              compact
              disabled={disabled}
              onPress={() => onChange(preset.iso)}
              style={[styles.chip, selected && styles.chipSelected]}
              textStyle={[
                styles.chipText,
                selected && styles.chipTextSelected,
              ]}
            >
              {preset.label}
            </Chip>
          );
        })}
      </ScrollView>

      <View style={styles.dateInputWrap}>
        {createElement('input', {
          id: 'task-due-date',
          type: 'date',
          value,
          disabled,
          onChange: (e) => onChange(e.target.value),
          style: {
            width: '100%',
            boxSizing: 'border-box',
            border: `1px solid ${COLORS.border}`,
            borderRadius: 10,
            padding: '12px 14px',
            fontSize: 15,
            color: COLORS.textPrimary,
            backgroundColor: COLORS.surface,
            fontFamily: 'inherit',
            outline: 'none',
          },
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    color: COLORS.textBody,
    fontWeight: '600',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  chip: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  chipSelected: {
    backgroundColor: COLORS.primaryContainer,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    color: COLORS.textBody,
  },
  chipTextSelected: {
    color: COLORS.onPrimaryContainer,
    fontWeight: '700',
  },
  dateInputWrap: {
    width: '100%',
  },
});
