/**
 * Shared authentication constants, validation rules, error messages,
 * and UI copy for Gig Task Manager.
 */

export const APP_TITLE = 'Gig Task Manager';

export const MIN_PASSWORD_LENGTH = 6;

export const AUTH_MESSAGES = {
  invalidEmail: 'Please enter a valid email address.',
  weakPassword: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
  invalidCredentials: 'Invalid credentials.',
  wrongCredentials: 'Incorrect email or password.',
  emailInUse: 'An account with this email already exists.',
  tooManyRequests: 'Too many attempts. Please wait a moment and try again.',
  emailAuthDisabled: 'Email/Password sign-in is disabled in Firebase Console.',
  networkError: 'Network error. Check your internet connection and try again.',
  genericError: 'Authentication failed.',
  noActiveSession: 'No active user session found.',
  accountCreated: 'Account created and signed in.',
  signedIn: 'Signed in successfully.',
  signedOut: 'Signed out.',
  passwordsDoNotMatch: 'Passwords do not match.',
};

/** Maps Firebase Auth error codes to user-facing messages. */
export const AUTH_ERROR_MAP = {
  'auth/email-already-in-use': AUTH_MESSAGES.emailInUse,
  'auth/invalid-email': AUTH_MESSAGES.invalidEmail,
  'auth/weak-password': AUTH_MESSAGES.weakPassword,
  'auth/invalid-credential': AUTH_MESSAGES.wrongCredentials,
  'auth/wrong-password': AUTH_MESSAGES.wrongCredentials,
  'auth/user-not-found': AUTH_MESSAGES.wrongCredentials,
  'auth/too-many-requests': AUTH_MESSAGES.tooManyRequests,
  'auth/operation-not-allowed': AUTH_MESSAGES.emailAuthDisabled,
  'auth/network-request-failed': AUTH_MESSAGES.networkError,
};

export const AUTH_COPY = {
  setupRequired: 'Firebase Setup Required',
  checkingSession: 'Checking session...',
  authenticatedSession: 'Authenticated Session',
  signIn: 'Sign In',
  signUp: 'Sign Up',
  signOut: 'Sign Out',
  verifyToken: 'Verify ID Token',
  working: 'Working...',
  pleaseWait: 'Please wait...',
  signedInAsLabel: 'Signed in as',
  uidLabel: 'UID',
  emailLabel: 'Email',
  emailPlaceholder: 'you@example.com',
  passwordLabel: 'Password',
  passwordPlaceholder: `Minimum ${MIN_PASSWORD_LENGTH} characters`,
  confirmPasswordLabel: 'Confirm Password',
  confirmPasswordPlaceholder: 'Re-enter your password',
  loginSubtitle: 'Sign in to manage your daily gig tasks',
  registerSubtitle: 'Create your worker account in seconds',
  profileHeading: 'Profile',
  profileStatsHeading: 'Productivity Overview',
  completionRateLabel: 'Completion Rate',
  totalLabel: 'Total',
  pendingLabel: 'Pending',
  completedLabel: 'Completed',
  highPriorityLabel: 'High Priority',
  accountSectionHeading: 'Account & App',
  accountStatusTitle: 'Account Status',
  accountStatusValue: 'Active • Email Verified Auth',
  syncStatusTitle: 'Cloud Sync',
  syncStatusValue: 'Real-time Firestore Sync',
  appVersionTitle: 'App Version',
  appVersionValue: 'Gig Task Manager v1.0.0',
  signOutDialogTitle: 'Sign Out?',
  signOutDialogBody: 'You will need to sign in again to access your tasks.',
  cancelButton: 'Cancel',
  newUserPrompt: 'New user?',
  existingUserPrompt: 'Already have an account?',
};
