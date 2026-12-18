/**
 * Responsive layout helpers so every screen adapts cleanly across small
 * Android phones (360dp), standard phones (390-412dp), large phones (430dp+),
 * and tablets without hardcoding dimensions for any single device.
 */

export const COMPACT_MAX_FONT_SCALE = 1.3;

const COMPACT_WIDTH_BREAKPOINT = 375;
const LARGE_WIDTH_BREAKPOINT = 480;

/**
 * Returns adaptive horizontal screen padding based on current viewport width.
 *
 * @param {number} windowWidth - Current logical viewport width.
 * @returns {number} Horizontal padding in logical pixels.
 */
export function getHorizontalPadding(windowWidth) {
  if (windowWidth < COMPACT_WIDTH_BREAKPOINT) {
    return 12;
  }
  if (windowWidth >= LARGE_WIDTH_BREAKPOINT) {
    return 24;
  }
  return 16;
}

/**
 * Derives a friendly display name from an email address (e.g. `nagaraj.b@gmail.com` -> `Nagaraj B`).
 *
 * @param {string | null | undefined} email - User email address.
 * @returns {string} Human-friendly worker name fallback.
 */
export function getDisplayNameFromEmail(email) {
  if (typeof email !== 'string' || !email.includes('@')) {
    return 'Gig Worker';
  }
  const localPart = email.split('@')[0].trim();
  if (!localPart) {
    return 'Gig Worker';
  }
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ');
}
