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
import { APP_TITLE, AUTH_COPY, AUTH_MESSAGES } from '../constants/auth';
import { ROUTES } from '../constants/routes';
import { COLORS } from '../constants/theme';
import { useAuthStore } from '../store/useAuthStore';

/**
 * Material Design 3 Registration screen with password confirmation
 * and Zod boundary validation.
 *
 * @param {{ navigation: { navigate: (route: string) => void } }} props - React Navigation props.
 * @returns {import('react').ReactElement} Register screen.
 */
export default function RegisterScreen({ navigation }) {
  const submitting = useAuthStore((state) => state.submitting);
  const storeError = useAuthStore((state) => state.error);
  const signUp = useAuthStore((state) => state.signUp);
  const clearFeedback = useAuthStore((state) => state.clearFeedback);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const displayError = localError || storeError;

  /** Validates password match and registers a new account via `useAuthStore`. */
  async function handleRegister() {
    setLocalError('');
    if (password !== confirmPassword) {
      setLocalError(AUTH_MESSAGES.passwordsDoNotMatch);
      return;
    }

    const ok = await signUp(email, password);
    if (ok) {
      setPassword('');
      setConfirmPassword('');
    }
  }

  /** Navigates back to the Login screen and clears stale errors. */
  function handleGoToLogin() {
    setLocalError('');
    clearFeedback();
    navigation.navigate(ROUTES.LOGIN);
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
              name="account-plus-outline"
              size={30}
              color={COLORS.primary}
            />
          </View>
          <Text variant="headlineSmall" style={styles.appTitle}>
            {APP_TITLE}
          </Text>
          <Text variant="bodyMedium" style={styles.appSubtitle}>
            {AUTH_COPY.registerSubtitle}
          </Text>
        </View>

        <Surface style={styles.card} elevation={2}>
          <Text variant="titleLarge" style={styles.cardTitle}>
            {AUTH_COPY.signUp}
          </Text>

          {displayError ? (
            <Text style={styles.errorBanner}>{displayError}</Text>
          ) : null}

          <TextInput
            id="register-email"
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
            id="register-password"
            mode="outlined"
            label={AUTH_COPY.passwordLabel}
            placeholder={AUTH_COPY.passwordPlaceholder}
            value={password}
            onChangeText={setPassword}
            autoComplete="new-password"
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

          <TextInput
            id="register-confirm-password"
            mode="outlined"
            label={AUTH_COPY.confirmPasswordLabel}
            placeholder={AUTH_COPY.confirmPasswordPlaceholder}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            autoComplete="new-password"
            secureTextEntry={!showPassword}
            disabled={submitting}
            left={<TextInput.Icon icon="lock-check-outline" />}
          />

          <Button
            mode="contained"
            onPress={handleRegister}
            loading={submitting}
            disabled={submitting}
            style={styles.submitButton}
            contentStyle={styles.submitButtonContent}
          >
            {submitting ? AUTH_COPY.pleaseWait : AUTH_COPY.signUp}
          </Button>

          <Pressable
            style={styles.switchRow}
            onPress={handleGoToLogin}
            disabled={submitting}
            accessibilityRole="button"
          >
            <Text style={styles.switchText}>{AUTH_COPY.existingUserPrompt}</Text>
            <Text style={styles.switchLink}>{AUTH_COPY.signIn}</Text>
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
