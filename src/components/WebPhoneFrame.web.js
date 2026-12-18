import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { COLORS, PHONE_FRAME } from '../constants/theme';

/**
 * Web-only development preview wrapper that displays the app inside a centered
 * mobile-sized bezel on desktop browsers.
 *
 * Strategy:
 * - This `.web.js` file is ONLY bundled for web; iOS and Android resolve
 *   `WebPhoneFrame.js` (a zero-overhead pass-through).
 * - Guarded by `__DEV__` so even production web builds render full-screen.
 * - Narrow mobile browser viewports also render full-screen without a bezel.
 *
 * @param {{ children: import('react').ReactNode }} props - Component props.
 * @returns {import('react').ReactElement | import('react').ReactNode} Preview frame or raw children.
 */
export default function WebPhoneFrame({ children }) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  if (!__DEV__ || windowWidth <= PHONE_FRAME.BREAKPOINT_WIDTH) {
    return children;
  }

  const availableScreenHeight = Math.max(
    PHONE_FRAME.MIN_HEIGHT,
    windowHeight - PHONE_FRAME.CHROME_HEIGHT
  );
  const screenHeight = Math.min(PHONE_FRAME.HEIGHT, availableScreenHeight);
  const shellChrome = (PHONE_FRAME.BEZEL_PADDING + PHONE_FRAME.BORDER_WIDTH) * 2;
  const shellWidth = PHONE_FRAME.WIDTH + shellChrome;
  const shellHeight =
    screenHeight + PHONE_FRAME.SPEAKER_AREA_HEIGHT + shellChrome;

  return (
    <View style={styles.backdrop}>
      <View
        style={[
          styles.phoneShell,
          {
            width: shellWidth,
            height: shellHeight,
          },
        ]}
      >
        <View style={styles.speakerArea}>
          <View style={styles.speakerBar} />
        </View>
        <View style={styles.screen}>{children}</View>
      </View>
      <Text style={styles.caption}>
        {PHONE_FRAME.DEVICE_NAME} preview ({PHONE_FRAME.WIDTH}×{Math.round(screenHeight)} pt)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    minHeight: '100%',
    backgroundColor: COLORS.webBackdrop,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 10,
  },
  phoneShell: {
    backgroundColor: COLORS.webBezel,
    borderRadius: PHONE_FRAME.OUTER_RADIUS,
    borderWidth: PHONE_FRAME.BORDER_WIDTH,
    borderColor: COLORS.webFrameBorder,
    padding: PHONE_FRAME.BEZEL_PADDING,
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.45,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 14 },
  },
  speakerArea: {
    height: PHONE_FRAME.SPEAKER_AREA_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakerBar: {
    width: 64,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.webSpeakerBar,
  },
  screen: {
    flex: 1,
    borderRadius: PHONE_FRAME.INNER_RADIUS,
    overflow: 'hidden',
    backgroundColor: COLORS.background,
  },
  caption: {
    fontSize: 12,
    color: COLORS.webCaptionText,
    letterSpacing: 0.2,
  },
});
