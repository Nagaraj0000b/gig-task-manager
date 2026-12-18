import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { z } from 'zod';
import {
  AUTH_ERROR_MAP,
  AUTH_MESSAGES,
  MIN_PASSWORD_LENGTH,
} from '../constants/auth';
import { FIRESTORE_COLLECTIONS } from '../constants/tasks';
import { auth, db, firebaseConfigMessage } from './firebase';

/**
 * Ensures Firebase Auth has been initialized before running an auth operation.
 *
 * @returns {import('firebase/auth').Auth} Initialized Firebase Auth instance.
 * @throws {Error} When `.env.local` is still missing or using placeholder values.
 */
function requireAuth() {
  if (!auth) {
    throw new Error(firebaseConfigMessage);
  }
  return auth;
}

/**
 * Zero-trust boundary schema for email/password credentials (Zod v4).
 * Trims accidental leading/trailing whitespace from email before validating.
 */
const credentialsSchema = z.object({
  email: z.string().trim().pipe(z.email(AUTH_MESSAGES.invalidEmail)),
  password: z.string().min(MIN_PASSWORD_LENGTH, AUTH_MESSAGES.weakPassword),
});

/**
 * Maps common Firebase Auth error codes to concise, user-friendly messages.
 *
 * @param {unknown} error - Raw error thrown by Firebase Auth or validation.
 * @returns {string} Readable error message safe to display in the UI.
 */
export function getAuthErrorMessage(error) {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : '';

  if (code && code in AUTH_ERROR_MAP) {
    return AUTH_ERROR_MAP[code];
  }

  return error instanceof Error ? error.message : AUTH_MESSAGES.genericError;
}

/**
 * Validates email and password input before sending a request to Firebase.
 *
 * @param {string} email - Raw email string entered by the user.
 * @param {string} password - Raw password string entered by the user.
 * @returns {{ email: string, password: string }} Validated credentials.
 * @throws {Error} When validation fails, containing the first issue message.
 */
function validateCredentials(email, password) {
  const parsed = credentialsSchema.safeParse({ email, password });
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? AUTH_MESSAGES.invalidCredentials
    );
  }
  return parsed.data;
}

/**
 * Ensures the signed-in user has a parent profile document at `users/{uid}`.
 * Creates it with `{ email, createdAt, updatedAt }` if it does not yet exist
 * (safe for both brand-new registrations and existing accounts created earlier).
 *
 * @param {import('firebase/auth').User} user - Authenticated Firebase Auth user.
 * @returns {Promise<void>} Resolves once the profile document exists.
 */
export async function ensureUserProfile(user) {
  if (!db || !user?.uid || !user?.email) {
    return;
  }

  const userDocRef = doc(db, FIRESTORE_COLLECTIONS.USERS, user.uid);
  const existing = await getDoc(userDocRef);
  if (!existing.exists()) {
    await setDoc(userDocRef, {
      email: user.email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

/**
 * Registers a new Firebase Auth account with email and password, then creates
 * the user's parent Firestore profile document at `users/{uid}`.
 *
 * @param {string} email - User email address.
 * @param {string} password - Password (minimum 6 characters).
 * @returns {Promise<import('firebase/auth').UserCredential>} Created user credential.
 * @throws {Error} On validation failure or Firebase Auth/Firestore errors.
 */
export async function signUpWithEmail(email, password) {
  const valid = validateCredentials(email, password);
  const credential = await createUserWithEmailAndPassword(
    requireAuth(),
    valid.email,
    valid.password
  );
  // Best-effort profile creation; if rules aren't published yet, auth still succeeds
  // and ensureUserProfile will backfill once rules are live.
  try {
    await ensureUserProfile(credential.user);
  } catch {
    // Non-blocking: handled cleanly once Firestore rules are published.
  }
  return credential;
}

/**
 * Signs in an existing Firebase Auth user with email and password, and ensures
 * their `users/{uid}` Firestore profile document exists.
 *
 * @param {string} email - Registered user email address.
 * @param {string} password - Account password.
 * @returns {Promise<import('firebase/auth').UserCredential>} Signed-in user credential.
 * @throws {Error} On validation failure or Firebase Auth errors.
 */
export async function signInWithEmail(email, password) {
  const valid = validateCredentials(email, password);
  const credential = await signInWithEmailAndPassword(
    requireAuth(),
    valid.email,
    valid.password
  );
  try {
    await ensureUserProfile(credential.user);
  } catch {
    // Non-blocking: handled cleanly once Firestore rules are published.
  }
  return credential;
}

/**
 * Signs out the currently authenticated user and clears persisted state.
 *
 * @returns {Promise<void>} Resolves once sign-out completes.
 */
export async function logOut() {
  return signOut(requireAuth());
}

/**
 * Subscribes to Firebase Auth state changes for the active app session.
 *
 * @param {(user: import('firebase/auth').User | null) => void} callback - Invoked whenever auth state changes.
 * @returns {import('firebase/auth').Unsubscribe} Unsubscribe function for effect cleanup.
 */
export function subscribeToAuthState(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

/**
 * Retrieves the current user's JWT ID token.
 * Useful for verifying authenticated requests to Firestore or external APIs.
 *
 * @param {boolean} [forceRefresh=false] - Force fetching a fresh token from Firebase.
 * @returns {Promise<string | null>} JWT ID token string, or null if signed out.
 */
export async function getCurrentIdToken(forceRefresh = false) {
  return auth?.currentUser ? auth.currentUser.getIdToken(forceRefresh) : null;
}
