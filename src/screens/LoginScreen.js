import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Button, Surface, Text, TextInput } from 'react-native-paper';
import { APP_TITLE, AUTH_COPY } from '../constants/auth';
import { ROUTES } from '../constants/routes';
import { COLORS } from '../constants/theme';
import { useAuthStore } from '../store/useAuthStore';

/**
 * Material Design 3 Login screen for existing gig workers.
 *
 * @param {{ navigation: { navigate: (route: string) => void } }} props - React Navigation props.
 * @returns {import('react').ReactElement} Login screen.
 */
export default function LoginScreen({ navigation }) {
  const submitting = useAuthStore((state) => state.submitting);
  const error = useAuthStore((state) => state.error);
  const signIn = useAuthStore((state) => state.signIn);
  const clearFeedback = useAuthStore((state) => state.clearFeedback);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  /** Submits email and password to Firebase Auth via `useAuthStore`. */
  async function handleLogin() {
    const ok = await signIn(email, password);
    if (ok) {
      setPassword('');
    }
  }

  /** Navigates to the Register screen and clears stale auth errors. */
  function handleGoToRegister() {
    clearFeedback();
    navigation.navigate(ROUTES.REGISTER);
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandHeader}>
          <View style={styles.logoCircle}>
            <MaterialCommunityIcons
              name="briefcase-check-outline"
              size={30}
              color={COLORS.primary}
            />
          </View>
          <Text variant="headlineSmall" style={styles.appTitle}>
            {APP_TITLE}
          </Text>
          <Text variant="bodyMedium" style={styles.appSubtitle}>
            {AUTH_COPY.loginSubtitle}
          </Text>
        </View>

        <Surface style={styles.card} elevation={2}>
          <Text variant="titleLarge" style={styles.cardTitle}>
            {AUTH_COPY.signIn}
          </Text>

          {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

          <TextInput
            id="auth-email"
            mode="outlined"
            label={AUTH_COPY.emailLabel}
            placeholder={AUTH_COPY.emailPlaceholder}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            disabled={submitting}
            left={<TextInput.Icon icon="email-outline" />}
          />

          <TextInput
            id="auth-password"
            mode="outlined"
            label={AUTH_COPY.passwordLabel}
            placeholder={AUTH_COPY.passwordPlaceholder}
            value={password}
            onChangeText={setPassword}
            autoComplete="current-password"
            secureTextEntry={!showPassword}
            disabled={submitting}
            left={<TextInput.Icon icon="lock-outline" />}
            right={
              <TextInput.Icon
                icon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                onPress={() => setShowPassword((prev) => !prev)}
              />
            }
          />

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={submitting}
            disabled={submitting}
            style={styles.submitButton}
            contentStyle={styles.submitButtonContent}
          >
            {submitting ? AUTH_COPY.pleaseWait : AUTH_COPY.signIn}
          </Button>

          <Pressable
            style={styles.switchRow}
            onPress={handleGoToRegister}
            disabled={submitting}
            accessibilityRole="button"
          >
            <Text style={styles.switchText}>{AUTH_COPY.newUserPrompt}</Text>
            <Text style={styles.switchLink}>{AUTH_COPY.signUp}</Text>
          </Pressable>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 20,
  },
  brandHeader: {
    alignItems: 'center',
    gap: 6,
  },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  appTitle: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  appSubtitle: {
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  cardTitle: {
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 2,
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
  submitButton: {
    marginTop: 6,
    borderRadius: 10,
  },
  submitButtonContent: {
    paddingVertical: 6,
  },
  switchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  switchText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    includeFontPadding: false,
  },
  switchLink: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '700',
    paddingHorizontal: 2,
    includeFontPadding: false,
  },
});
