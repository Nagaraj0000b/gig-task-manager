import { create } from 'zustand';
import { AUTH_MESSAGES } from '../constants/auth';
import {
  getAuthErrorMessage,
  getCurrentIdToken,
  logOut,
  signInWithEmail,
  signUpWithEmail,
  subscribeToAuthState,
} from '../services/authService';

/**
 * Global authentication store powered by Zustand v5.
 * Holds the active Firebase Auth user, initialization state, and auth actions
 * so every screen can subscribe to atomic slices without prop-drilling.
 */
export const useAuthStore = create((set) => ({
  user: null,
  initializing: true,
  submitting: false,
  error: '',
  statusMessage: '',

  /** Clears transient error and status banners. */
  clearFeedback: () => set({ error: '', statusMessage: '' }),

  /**
   * Starts the Firebase Auth state listener and keeps `user` and `initializing`
   * synchronized with the active session.
   *
   * @returns {() => void} Unsubscribe function for cleanup on unmount.
   */
  startAuthListener: () =>
    subscribeToAuthState((currentUser) => {
      set({ user: currentUser, initializing: false });
    }),

  /**
   * Signs in an existing user with email and password.
   *
   * @param {string} email - User email address.
   * @param {string} password - Account password.
   * @returns {Promise<boolean>} True if sign-in succeeded, false otherwise.
   */
  signIn: async (email, password) => {
    set({ error: '', statusMessage: '', submitting: true });
    try {
      await signInWithEmail(email, password);
      set({ statusMessage: AUTH_MESSAGES.signedIn });
      return true;
    } catch (err) {
      set({ error: getAuthErrorMessage(err) });
      return false;
    } finally {
      set({ submitting: false });
    }
  },

  /**
   * Registers a new email/password user and creates their Firestore profile doc.
   *
   * @param {string} email - User email address.
   * @param {string} password - Account password.
   * @returns {Promise<boolean>} True if registration succeeded, false otherwise.
   */
  signUp: async (email, password) => {
    set({ error: '', statusMessage: '', submitting: true });
    try {
      await signUpWithEmail(email, password);
      set({ statusMessage: AUTH_MESSAGES.accountCreated });
      return true;
    } catch (err) {
      set({ error: getAuthErrorMessage(err) });
      return false;
    } finally {
      set({ submitting: false });
    }
  },

  /**
   * Signs out the active user.
   *
   * @returns {Promise<boolean>} True if sign-out succeeded.
   */
  signOut: async () => {
    set({ error: '', statusMessage: '', submitting: true });
    try {
      await logOut();
      set({ statusMessage: AUTH_MESSAGES.signedOut });
      return true;
    } catch (err) {
      set({ error: getAuthErrorMessage(err) });
      return false;
    } finally {
      set({ submitting: false });
    }
  },

  /**
   * Forces a fresh JWT ID token fetch to verify the active Firebase session.
   *
   * @returns {Promise<boolean>} True if a token was returned.
   */
  verifyIdToken: async () => {
    set({ error: '', statusMessage: '', submitting: true });
    try {
      const token = await getCurrentIdToken(true);
      if (!token) {
        set({ error: AUTH_MESSAGES.noActiveSession });
        return false;
      }
      set({
        statusMessage: `ID token verified (length: ${token.length} chars).`,
      });
      return true;
    } catch (err) {
      set({ error: getAuthErrorMessage(err) });
      return false;
    } finally {
      set({ submitting: false });
    }
  },
}));
