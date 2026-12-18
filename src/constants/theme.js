/**
 * Shared design tokens and layout constants for Gig Task Manager.
 * Centralizes colors, spacing, radii, and web phone-preview dimensions
 * to avoid hardcoded magic values across components.
 */

export const COLORS = {
  background: '#f1f5f9',
  surface: '#ffffff',
  primary: '#2563eb',
  danger: '#dc2626',
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textBody: '#334155',
  placeholder: '#94a3b8',
  border: '#cbd5e1',
  borderSubtle: '#e2e8f0',
  surfaceMuted: '#f8fafc',
  errorBg: '#fef2f2',
  errorText: '#b91c1c',
  errorBorder: '#fecaca',
  successBg: '#f0fdf4',
  successText: '#15803d',
  successBorder: '#bbf7d0',
  priorityHighBg: '#fef2f2',
  priorityHighText: '#b91c1c',
  priorityMediumBg: '#fffbeb',
  priorityMediumText: '#b45309',
  priorityLowBg: '#ecfdf5',
  priorityLowText: '#047857',
  overdueBg: '#fee2e2',
  overdueText: '#991b1b',
  primaryContainer: '#dbeafe',
  onPrimaryContainer: '#1e3a8a',
  webBackdrop: '#0f172a',
  webBezel: '#1e293b',
  webFrameBorder: '#334155',
  webSpeakerBar: '#475569',
  webCaptionText: '#94a3b8',
  shadow: '#000000',
};

export const PHONE_FRAME = {
  /** Device label shown under the web development preview bezel. */
  DEVICE_NAME: 'iPhone 17',
  /** iPhone 17 logical viewport width in CSS points (1206px physical @ 3x). */
  WIDTH: 402,
  /** iPhone 17 logical viewport height in CSS points (2622px physical @ 3x). */
  HEIGHT: 874,
  /** Minimum inner screen height so content remains readable on short laptop windows. */
  MIN_HEIGHT: 560,
  /** Outer vertical margin + bezel chrome reserved around the screen on desktop browsers. */
  CHROME_HEIGHT: 96,
  /** Browser widths at or below this value render full-screen without the bezel. */
  BREAKPOINT_WIDTH: 460,
  /** Outer corner radius for the phone shell. */
  OUTER_RADIUS: 42,
  /** Inner corner radius for the app viewport inside the bezel. */
  INNER_RADIUS: 32,
  /** Thickness of the simulated bezel padding. */
  BEZEL_PADDING: 10,
  /** Outer bezel border width (added to shell dimensions so inner viewport stays exact). */
  BORDER_WIDTH: 2,
  /** Height of the top Dynamic Island / speaker area inside the bezel. */
  SPEAKER_AREA_HEIGHT: 24,
};
