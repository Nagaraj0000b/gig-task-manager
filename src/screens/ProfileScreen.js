import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import {
  Appbar,
  Avatar,
  Button,
  Card,
  Dialog,
  Divider,
  List,
  Portal,
  Surface,
  Text,
} from 'react-native-paper';
import { AUTH_COPY } from '../constants/auth';
import { COLORS } from '../constants/theme';
import { useAuthStore } from '../store/useAuthStore';
import { useTaskStore } from '../store/useTaskStore';
import {
  COMPACT_MAX_FONT_SCALE,
  getDisplayNameFromEmail,
  getHorizontalPadding,
} from '../utils/responsive';
import { getTaskCounts } from '../utils/taskFilters';

/**
 * Modern Material Design 3 Worker Profile screen displaying a tinted hero
 * identity header, completion progress bar, 3 productivity metric cards,
 * clean Account & App info rows, and a Sign Out flow with confirmation dialog.
 *
 * @returns {import('react').ReactElement} Profile screen.
 */
export default function ProfileScreen() {
  const { width } = useWindowDimensions();
  const horizontalPadding = getHorizontalPadding(width);

  const user = useAuthStore((state) => state.user);
  const submitting = useAuthStore((state) => state.submitting);
  const error = useAuthStore((state) => state.error);
  const signOut = useAuthStore((state) => state.signOut);

  const tasks = useTaskStore((state) => state.tasks);
  const resetTasks = useTaskStore((state) => state.resetTasks);

  const [signOutDialogVisible, setSignOutDialogVisible] = useState(false);

  const counts = useMemo(() => getTaskCounts(tasks), [tasks]);
  const displayName = useMemo(
    () => getDisplayNameFromEmail(user?.email),
    [user?.email]
  );
  const avatarLetter = displayName.charAt(0).toUpperCase();
  const completionPercent = Math.round(counts.completionRate * 100);

  /** Signs out the active user and clears local task state. */
  async function handleConfirmSignOut() {
    setSignOutDialogVisible(false);
    const ok = await signOut();
    if (ok) {
      resetTasks();
    }
  }

  return (
    <View style={styles.screen}>
      <Appbar.Header elevated style={styles.header}>
        <View
          style={[styles.headerContent, { paddingHorizontal: horizontalPadding }]}
        >
          <Text
            variant="titleLarge"
            maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
            style={styles.headerTitle}
          >
            {AUTH_COPY.profileHeading}
          </Text>
        </View>
      </Appbar.Header>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding },
        ]}
      >
        {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

        <Surface style={styles.heroCard} elevation={2}>
          <View style={styles.heroBanner} />
          <View style={styles.heroBody}>
            <Avatar.Text
              size={68}
              label={avatarLetter}
              style={styles.avatar}
              color={COLORS.surface}
            />
            <Text variant="titleLarge" style={styles.displayName}>
              {displayName}
            </Text>
            <Text
              variant="bodyMedium"
              style={styles.emailText}
              numberOfLines={1}
              ellipsizeMode="middle"
            >
              {user?.email ?? ''}
            </Text>
          </View>
        </Surface>

        <Surface style={styles.progressCard} elevation={1}>
          <View style={styles.progressHeader}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
              {AUTH_COPY.profileStatsHeading}
            </Text>
            <Text variant="labelLarge" style={styles.percentText}>
              {completionPercent}%
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${completionPercent}%` },
              ]}
            />
          </View>
          <Text variant="bodySmall" style={styles.progressCaption}>
            {counts.completed} of {counts.total} tasks completed
          </Text>
        </Surface>

        <View style={styles.statsRow}>
          <Surface style={styles.statCard} elevation={1}>
            <Text
              variant="headlineSmall"
              maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
              style={styles.statPending}
            >
              {counts.incomplete}
            </Text>
            <Text
              variant="labelSmall"
              numberOfLines={1}
              maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
              style={styles.statLabel}
            >
              {AUTH_COPY.pendingLabel}
            </Text>
          </Surface>

          <Surface style={styles.statCard} elevation={1}>
            <Text
              variant="headlineSmall"
              maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
              style={styles.statDone}
            >
              {counts.completed}
            </Text>
            <Text
              variant="labelSmall"
              numberOfLines={1}
              maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
              style={styles.statLabel}
            >
              {AUTH_COPY.completedLabel}
            </Text>
          </Surface>

          <Surface style={styles.statCard} elevation={1}>
            <Text
              variant="headlineSmall"
              maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
              style={styles.statHigh}
            >
              {counts.highPriorityPending}
            </Text>
            <Text
              variant="labelSmall"
              numberOfLines={1}
              maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
              style={styles.statLabel}
            >
              {AUTH_COPY.highPriorityLabel}
            </Text>
          </Surface>
        </View>

        <Card style={styles.sectionCard} mode="elevated">
          <List.Section style={styles.listSection}>
            <List.Subheader style={styles.listSubheader}>
              {AUTH_COPY.accountSectionHeading}
            </List.Subheader>
            <List.Item
              title={AUTH_COPY.accountStatusTitle}
              description={AUTH_COPY.accountStatusValue}
              left={(props) => (
                <List.Icon
                  {...props}
                  icon="shield-check-outline"
                  color={COLORS.primary}
                />
              )}
            />
            <Divider />
            <List.Item
              title={AUTH_COPY.syncStatusTitle}
              description={AUTH_COPY.syncStatusValue}
              left={(props) => (
                <List.Icon
                  {...props}
                  icon="cloud-check-outline"
                  color={COLORS.successText}
                />
              )}
            />
            <Divider />
            <List.Item
              title={AUTH_COPY.appVersionTitle}
              description={AUTH_COPY.appVersionValue}
              left={(props) => (
                <List.Icon
                  {...props}
                  icon="information-outline"
                  color={COLORS.textSecondary}
                />
              )}
            />
          </List.Section>
        </Card>

        <Button
          mode="outlined"
          icon="logout"
          textColor={COLORS.danger}
          onPress={() => setSignOutDialogVisible(true)}
          loading={submitting}
          disabled={submitting}
          style={styles.signOutButton}
          contentStyle={styles.signOutContent}
        >
          {AUTH_COPY.signOut}
        </Button>
      </ScrollView>

      <Portal>
        <Dialog
          visible={signOutDialogVisible}
          onDismiss={() => setSignOutDialogVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title>{AUTH_COPY.signOutDialogTitle}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">{AUTH_COPY.signOutDialogBody}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSignOutDialogVisible(false)}>
              {AUTH_COPY.cancelButton}
            </Button>
            <Button textColor={COLORS.danger} onPress={handleConfirmSignOut}>
              {AUTH_COPY.signOut}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
  content: {
    paddingVertical: 16,
    paddingBottom: 32,
    gap: 14,
  },
  errorBanner: {
    backgroundColor: COLORS.errorBg,
    color: COLORS.errorText,
    borderWidth: 1,
    borderColor: COLORS.errorBorder,
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  heroBanner: {
    height: 54,
    backgroundColor: COLORS.primaryContainer,
  },
  heroBody: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 20,
    marginTop: -34,
    gap: 4,
  },
  avatar: {
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
  displayName: {
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 6,
  },
  emailText: {
    color: COLORS.textSecondary,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
  },
  progressCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  percentText: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    backgroundColor: COLORS.borderSubtle,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  progressCaption: {
    color: COLORS.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 4,
  },
  statPending: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  statDone: {
    fontWeight: '700',
    color: COLORS.successText,
  },
  statHigh: {
    fontWeight: '700',
    color: COLORS.priorityHighText,
  },
  statLabel: {
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  listSection: {
    marginVertical: 0,
  },
  listSubheader: {
    fontWeight: '700',
    color: COLORS.textSecondary,
    paddingBottom: 0,
  },
  signOutButton: {
    borderColor: COLORS.danger,
    borderRadius: 12,
    marginTop: 4,
  },
  signOutContent: {
    paddingVertical: 6,
  },
  dialog: {
    borderRadius: 20,
    backgroundColor: COLORS.surface,
  },
});
