import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { TextStyle } from 'react-native';

export const INTER_FONT_FAMILIES = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

const TYPOGRAPHY_STYLE_KEYS = new Set([
  'fontSize',
  'fontWeight',
  'lineHeight',
  'letterSpacing',
  'textAlign',
  'fontStyle',
  'fontVariant',
  'textTransform',
  'textDecorationLine',
  'includeFontPadding',
]);

/**
 * Loads the bundled Inter font weights used across the application.
 */
export function useInterFonts() {
  return useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
}

/**
 * Maps React Native fontWeight tokens to the corresponding bundled Inter font family name.
 */
export function getInterFontFamily(fontWeight?: TextStyle['fontWeight']): string {
  const normalized = fontWeight === undefined ? '' : String(fontWeight).trim().toLowerCase();
  if (
    normalized === '700' ||
    normalized === '800' ||
    normalized === '900' ||
    normalized === 'bold'
  ) {
    return INTER_FONT_FAMILIES.bold;
  }
  if (normalized === '600') {
    return INTER_FONT_FAMILIES.semiBold;
  }
  if (normalized === '500') {
    return INTER_FONT_FAMILIES.medium;
  }
  return INTER_FONT_FAMILIES.regular;
}

/**
 * Returns an inline TextStyle applying Inter and clearing numeric fontWeight so
 * Android does not fall back to system Roboto.
 */
export function getInterTextStyle(fontWeight?: TextStyle['fontWeight']): TextStyle {
  return {
    fontFamily: getInterFontFamily(fontWeight),
    fontWeight: undefined,
  };
}

function isTypographyStyleObject(style: unknown): style is Record<string, any> {
  if (!style || typeof style !== 'object' || Array.isArray(style)) {
    return false;
  }
  return Object.keys(style).some((key) => TYPOGRAPHY_STYLE_KEYS.has(key));
}

/**
 * Transforms a StyleSheet definition object so every typography entry uses the matching
 * bundled Inter font family while preserving explicit fontFamily overrides (e.g. monospace).
 */
export function withInterFontStyles<T extends Record<string, any>>(styles: T): T {
  const next: Record<string, any> = {};

  for (const [key, value] of Object.entries(styles)) {
    // Preserve styles that declare their own fontFamily key (even when Platform.select returns undefined on Web).
    if (
      isTypographyStyleObject(value) &&
      !Object.prototype.hasOwnProperty.call(value, 'fontFamily')
    ) {
      const { fontWeight, ...rest } = value;
      next[key] = {
        ...rest,
        fontFamily: getInterFontFamily(fontWeight),
      };
    } else {
      next[key] = value;
    }
  }

  return next as T;
}
