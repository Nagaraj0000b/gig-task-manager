import DateTimePicker from '@react-native-community/datetimepicker';
import { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Text } from 'react-native-paper';
import { TASK_COPY } from '../constants/tasks';
import { COLORS } from '../constants/theme';
import { formatDisplayDate, getQuickPickDates } from '../utils/dateHelpers';
import { formatDueDateInput, parseDueDateInput } from '../utils/taskSchemas';

/**
 * Native (Android & iOS) due-date selector combining quick-pick chips
 * (`Today`, `Tomorrow`, `+3 Days`, `Next Week`) with `@react-native-community/datetimepicker`.
 *
 * @param {{
 *   value: string,
 *   onChange: (isoDate: string) => void,
 *   disabled?: boolean,
 * }} props - DueDateField props.
 * @returns {import('react').ReactElement} Native due-date selector.
 */
export default function DueDateField({ value, onChange, disabled = false }) {
  const [showPicker, setShowPicker] = useState(false);
  const quickPicks = useMemo(() => getQuickPickDates(), []);
  const selectedDate = parseDueDateInput(value) ?? new Date();

  /**
   * Handles native DateTimePicker selection changes.
   *
   * @param {{ type: string }} event - Picker event.
   * @param {Date | undefined} pickedDate - Newly picked date.
   */
  function handlePickerChange(event, pickedDate) {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (event.type === 'set' && pickedDate) {
      onChange(formatDueDateInput(pickedDate));
    }
  }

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

      <Button
        mode="outlined"
        icon="calendar"
        onPress={() => setShowPicker((prev) => !prev)}
        disabled={disabled}
        contentStyle={styles.pickerButtonContent}
        style={styles.pickerButton}
      >
        {formatDisplayDate(selectedDate)}
      </Button>

      {showPicker ? (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={handlePickerChange}
        />
      ) : null}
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
  pickerButton: {
    borderColor: COLORS.border,
    borderRadius: 10,
  },
  pickerButtonContent: {
    justifyContent: 'flex-start',
    paddingVertical: 4,
  },
});
