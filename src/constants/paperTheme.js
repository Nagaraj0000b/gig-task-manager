import { DefaultTheme as NavigationDefaultTheme } from '@react-navigation/native';
import { MD3LightTheme, adaptNavigationTheme } from 'react-native-paper';
import { COLORS } from './theme';

/**
 * Custom Material Design 3 light theme for React Native Paper.
 * Uses Cobalt Blue primary tokens and crisp slate surfaces from `theme.js`.
 */
export const paperTheme = {
  ...MD3LightTheme,
  roundness: 4,
  colors: {
    ...MD3LightTheme.colors,
    primary: COLORS.primary,
    onPrimary: COLORS.surface,
    primaryContainer: COLORS.primaryContainer,
    onPrimaryContainer: COLORS.onPrimaryContainer,
    secondary: COLORS.textSecondary,
    background: COLORS.background,
    surface: COLORS.surface,
    surfaceVariant: COLORS.surfaceMuted,
    onSurface: COLORS.textPrimary,
    onSurfaceVariant: COLORS.textSecondary,
    outline: COLORS.border,
    outlineVariant: COLORS.borderSubtle,
    error: COLORS.danger,
    errorContainer: COLORS.errorBg,
    onErrorContainer: COLORS.errorText,
  },
};

const { LightTheme: AdaptedNavigationLightTheme } = adaptNavigationTheme({
  reactNavigationLight: NavigationDefaultTheme,
  materialLight: paperTheme,
});

/**
 * Unified React Navigation theme synchronized with the MD3 Paper palette.
 */
export const navigationTheme = {
  ...AdaptedNavigationLightTheme,
  colors: {
    ...AdaptedNavigationLightTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.textPrimary,
    border: COLORS.borderSubtle,
  },
};
