import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { PaperProvider, Surface, Text } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import WebPhoneFrame from './src/components/WebPhoneFrame';
import { APP_TITLE, AUTH_COPY } from './src/constants/auth';
import { paperTheme } from './src/constants/paperTheme';
import { COLORS } from './src/constants/theme';
import AppNavigator from './src/navigation/AppNavigator';
import {
  firebaseConfigMessage,
  firebaseConfigured,
} from './src/services/firebase';

/**
 * Root application component for Gig Task Manager.
 * Wraps the app in SafeAreaProvider, React Native Paper's MD3 theme provider,
 * and the web-dev-only `WebPhoneFrame` (no-op pass-through on iOS/Android).
 *
 * @returns {import('react').ReactElement} Root app tree.
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <WebPhoneFrame>
        <PaperProvider theme={paperTheme}>
          {firebaseConfigured ? (
            <AppNavigator />
          ) : (
            <View style={styles.centered}>
              <Surface style={styles.setupCard} elevation={2}>
                <Text variant="headlineSmall" style={styles.title}>
                  {APP_TITLE}
                </Text>
                <Text variant="titleSmall" style={styles.subtitle}>
                  {AUTH_COPY.setupRequired}
                </Text>
                <Text variant="bodyMedium" style={styles.body}>
                  {firebaseConfigMessage}
                </Text>
              </Surface>
            </View>
          )}
          <StatusBar style="dark" />
        </PaperProvider>
      </WebPhoneFrame>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  setupCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    gap: 8,
  },
  title: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    color: COLORS.textSecondary,
  },
  body: {
    color: COLORS.textBody,
    lineHeight: 20,
  },
});
