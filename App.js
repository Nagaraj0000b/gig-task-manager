import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import TaskCrudTestPanel from './src/components/TaskCrudTestPanel';
import WebPhoneFrame from './src/components/WebPhoneFrame';
import { APP_TITLE, AUTH_COPY, AUTH_MESSAGES } from './src/constants/auth';
import { COLORS } from './src/constants/theme';
import {
  getAuthErrorMessage,
  getCurrentIdToken,
  logOut,
  signInWithEmail,
  signUpWithEmail,
  subscribeToAuthState,
} from './src/services/authService';
import {
  firebaseConfigMessage,
  firebaseConfigured,
} from './src/services/firebase';

/**
 * Root application component for verifying Firebase Email/Password auth.
 * Renders a setup prompt until `.env.local` is configured, then displays
 * either the Sign In / Sign Up form or the authenticated user card.
 *
 * @returns {import('react').ReactElement} Root app view.
 */
export default function App() {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((currentUser) => {
      setUser(currentUser);
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  /**
   * Executes an auth action with shared loading, error, and status handling.
   *
   * @param {() => Promise<void>} action - Async auth handler to run.
   */
  async function runAuthAction(action) {
    setError('');
    setStatusMessage('');
    setSubmitting(true);
    try {
      await action();
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  /** Handles creating a new email/password account. */
  function handleSignUp() {
    runAuthAction(async () => {
      await signUpWithEmail(email, password);
      setPassword('');
      setStatusMessage(AUTH_MESSAGES.accountCreated);
    });
  }

  /** Handles signing in to an existing email/password account. */
  function handleSignIn() {
    runAuthAction(async () => {
      await signInWithEmail(email, password);
      setPassword('');
      setStatusMessage(AUTH_MESSAGES.signedIn);
    });
  }

  /** Switches between Sign In and Sign Up modes and clears old feedback. */
  function toggleAuthMode() {
    setIsSignUpMode((prev) => !prev);
    setError('');
    setStatusMessage('');
  }

  /** Submits the current auth form based on whether Sign Up mode is active. */
  function handleSubmit() {
    if (isSignUpMode) {
      handleSignUp();
    } else {
      handleSignIn();
    }
  }

  /** Handles signing out of the current session. */
  function handleSignOut() {
    runAuthAction(async () => {
      await logOut();
      setStatusMessage(AUTH_MESSAGES.signedOut);
    });
  }

  /** Verifies that Firebase can mint a JWT ID token for the signed-in user. */
  function handleVerifyToken() {
    runAuthAction(async () => {
      const token = await getCurrentIdToken(true);
      if (!token) {
        setError(AUTH_MESSAGES.noActiveSession);
        return;
      }
      setStatusMessage(`ID token verified (length: ${token.length} chars).`);
    });
  }

  if (!firebaseConfigured) {
    return (
      <WebPhoneFrame>
        <View style={styles.centered}>
          <View style={styles.card}>
            <Text style={styles.title}>{APP_TITLE}</Text>
            <Text style={styles.subtitle}>{AUTH_COPY.setupRequired}</Text>
            <Text style={styles.body}>{firebaseConfigMessage}</Text>
          </View>
          <StatusBar style="dark" />
        </View>
      </WebPhoneFrame>
    );
  }

  if (initializing) {
    return (
      <WebPhoneFrame>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>{AUTH_COPY.checkingSession}</Text>
          <StatusBar style="dark" />
        </View>
      </WebPhoneFrame>
    );
  }

  return (
    <WebPhoneFrame>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.title}>{APP_TITLE}</Text>
          <Text style={styles.subtitle}>
            {user
              ? AUTH_COPY.authenticatedSession
              : isSignUpMode
                ? AUTH_COPY.signUp
                : AUTH_COPY.signIn}
          </Text>

          {error ? <Text style={styles.errorBanner}>{error}</Text> : null}
          {statusMessage ? (
            <Text style={styles.successBanner}>{statusMessage}</Text>
          ) : null}

          {user ? (
            <View style={styles.section}>
              <Text style={styles.label}>{AUTH_COPY.signedInAsLabel}</Text>
              <Text style={styles.value}>{user.email}</Text>

              <Text style={styles.label}>{AUTH_COPY.uidLabel}</Text>
              <Text style={styles.monoValue} selectable>
                {user.uid}
              </Text>

              <Pressable
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.pressed,
                ]}
                onPress={handleVerifyToken}
                disabled={submitting}
              >
                <Text style={styles.secondaryButtonText}>
                  {submitting ? AUTH_COPY.working : AUTH_COPY.verifyToken}
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.dangerButton,
                  pressed && styles.pressed,
                ]}
                onPress={handleSignOut}
                disabled={submitting}
              >
                <Text style={styles.primaryButtonText}>{AUTH_COPY.signOut}</Text>
              </Pressable>

              <TaskCrudTestPanel uid={user.uid} />
            </View>
          ) : (
            <View style={styles.section}>
              <Text style={styles.label}>{AUTH_COPY.emailLabel}</Text>
              <TextInput
                id="auth-email"
                style={styles.input}
                placeholder={AUTH_COPY.emailPlaceholder}
                placeholderTextColor={COLORS.placeholder}
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                editable={!submitting}
              />

              <Text style={styles.label}>{AUTH_COPY.passwordLabel}</Text>
              <TextInput
                id="auth-password"
                style={styles.input}
                placeholder={AUTH_COPY.passwordPlaceholder}
                placeholderTextColor={COLORS.placeholder}
                autoComplete={isSignUpMode ? 'new-password' : 'current-password'}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                editable={!submitting}
              />

              <Pressable
                style={({ pressed }) => [
                  styles.primaryButton,
                  submitting && styles.disabled,
                  pressed && styles.pressed,
                ]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                <Text style={styles.primaryButtonText}>
                  {submitting
                    ? AUTH_COPY.pleaseWait
                    : isSignUpMode
                      ? AUTH_COPY.signUp
                      : AUTH_COPY.signIn}
                </Text>
              </Pressable>

              <Pressable
                style={styles.switchRow}
                onPress={toggleAuthMode}
                disabled={submitting}
                accessibilityRole="button"
              >
                <Text style={styles.switchText}>
                  {isSignUpMode
                    ? AUTH_COPY.existingUserPrompt
                    : AUTH_COPY.newUserPrompt}
                </Text>
                <Text style={styles.switchLink}>
                  {isSignUpMode ? AUTH_COPY.signIn : AUTH_COPY.signUp}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
      <StatusBar style="dark" />
      </KeyboardAvoidingView>
    </WebPhoneFrame>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    shadowColor: COLORS.textPrimary,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textBody,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  section: {
    gap: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textBody,
    marginTop: 4,
  },
  value: {
    fontSize: 15,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  monoValue: {
    fontSize: 13,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryButtonText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: COLORS.danger,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  errorBanner: {
    backgroundColor: COLORS.errorBg,
    color: COLORS.errorText,
    borderWidth: 1,
    borderColor: COLORS.errorBorder,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    marginBottom: 8,
  },
  successBanner: {
    backgroundColor: COLORS.successBg,
    color: COLORS.successText,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    marginBottom: 8,
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.85,
  },
  switchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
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
