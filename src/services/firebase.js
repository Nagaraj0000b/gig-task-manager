import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

/**
 * Firebase Web App configuration loaded from Expo public environment variables.
 * These variables are defined in gig-task-manager/.env.local (ignored by Git).
 */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const PLACEHOLDER_PREFIX = 'PASTE_YOUR_';

/**
 * Checks whether all required Firebase configuration values are present
 * and no longer set to template placeholders.
 *
 * @returns {boolean} True when Firebase config looks populated.
 */
function isFirebaseConfigured() {
  return Object.values(firebaseConfig).every(
    (value) =>
      typeof value === 'string' &&
      value.trim().length > 0 &&
      !value.startsWith(PLACEHOLDER_PREFIX)
  );
}

/** True when all Firebase env vars are populated with real values. */
export const firebaseConfigured = isFirebaseConfigured();

/** Message shown when Firebase environment variables are missing or placeholders. */
export const firebaseConfigMessage =
  'Fill in all EXPO_PUBLIC_FIREBASE_* values in gig-task-manager/.env.local and restart Expo with `npx expo start -c`.';

/**
 * Singleton Firebase App instance. Reuses the existing app on Expo Fast Refresh
 * so hot reloads never throw duplicate-app errors.
 */
const app = firebaseConfigured
  ? getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

/**
 * Creates or retrieves the singleton Firebase Auth instance.
 *
 * Strategy:
 * - On web, Firebase automatically uses browser persistence via `getAuth`.
 * - On iOS and Android, React Native has no `window.localStorage`, so we pass
 *   `getReactNativePersistence(AsyncStorage)` to `initializeAuth` to persist
 *   user sessions across app restarts.
 *
 * @returns {import('firebase/auth').Auth | null} Configured Auth instance, or null if unconfigured.
 */
function createAuthInstance() {
  if (!app) {
    return null;
  }

  if (Platform.OS === 'web') {
    return getAuth(app);
  }

  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Fast Refresh can re-run this module after Auth is already initialized.
    return getAuth(app);
  }
}

/** Shared Firebase Auth instance used across the app (null until .env.local is configured). */
export const auth = createAuthInstance();

/** Shared Cloud Firestore database instance used across the app (null until .env.local is configured). */
export const db = app ? getFirestore(app) : null;
