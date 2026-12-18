/**
 * Native (iOS / Android) pass-through for `WebPhoneFrame`.
 *
 * Strategy:
 * Metro resolves `WebPhoneFrame.web.js` on web and this file on iOS/Android,
 * ensuring the web debug bezel code and styles are never bundled into native
 * mobile builds.
 *
 * @param {{ children: import('react').ReactNode }} props - Component props.
 * @returns {import('react').ReactNode} Original children unchanged.
 */
export default function WebPhoneFrame({ children }) {
  return children;
}
