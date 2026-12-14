import { Platform } from 'react-native';

import { radius } from './radius';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonSizeSpec {
  height: number;
  paddingHorizontal: number;
  borderRadius: number;
  fontSize: number;
  lineHeight: number;
  fontWeight: '600' | '700';
  iconSize: number;
}

export const BUTTON_SIZES: Record<ButtonSize, ButtonSizeSpec> = {
  // Compact card, toolbar, header, and pagination actions (paired with hitSlop for 44px+ touch area)
  sm: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    iconSize: 15,
  },
  // Standard form footer, modal, and admin/section actions (44px touch target)
  md: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    iconSize: 17,
  },
  // Primary full-width auth and standalone confirmation CTAs
  lg: {
    height: 52,
    paddingHorizontal: 24,
    borderRadius: radius.md,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    iconSize: 18,
  },
};

export const platform = {
  // Normalize font sizes to prevent Android from appearing smaller
  normalize: {
    fontSize: {
      h1: Platform.select({
        ios: 24,
        android: 26,
      }),
      h2: Platform.select({
        ios: 20,
        android: 22,
      }),
      h3: Platform.select({
        ios: 18,
        android: 20,
      }),
      body: Platform.select({
        ios: 16,
        android: 17,
      }),
      caption: Platform.select({
        ios: 14,
        android: 15,
      }),
      small: Platform.select({
        ios: 12,
        android: 13,
      }),
    },
    lineHeight: {
      h1: Platform.select({
        ios: 32,
        android: 34,
      }),
      h2: Platform.select({
        ios: 28,
        android: 30,
      }),
      h3: Platform.select({
        ios: 24,
        android: 26,
      }),
      body: Platform.select({
        ios: 22,
        android: 24,
      }),
      caption: Platform.select({
        ios: 18,
        android: 20,
      }),
      small: Platform.select({
        ios: 16,
        android: 17,
      }),
    },
  },
  
  // Input-specific normalization (44px max single-line height, 8px radius)
  input: {
    height: 44,
    minHeight: 44,
    borderRadius: radius.md,
    paddingVertical: 0,
    paddingHorizontal: 14,
    multilineMinHeight: 88,
    multilinePaddingVertical: 10,
    fontSize: Platform.select({
      ios: 15,
      android: 16,
    }),
    lineHeight: Platform.select({
      ios: 20,
      android: 22,
    }),
    // Android-specific fixes to prevent compression
    android: {
      textAlignVertical: 'center',
      includeFontPadding: false,
    },
  },
  
  // Touch target normalization
  touchTarget: {
    minSize: 44,
    buttonHeight: 44,
    iconButtonSize: 44,
  },

  // Standardized button dimensions (fixed heights prevent disabled/enabled size shifts)
  button: {
    ...BUTTON_SIZES,
    smHitSlop: { top: 4, bottom: 4, left: 4, right: 4 },
    disabledFlat: {
      shadowOpacity: 0,
      elevation: 0,
    },
  },
  
  // Spacing normalization to ensure consistent density
  spacing: {
    screenHorizontal: 20,
    sectionSpacing: 24,
    fieldSpacing: 20,
    labelSpacing: 8,
    cardPadding: 20,
    footerPadding: 16,
    // Android-specific adjustments to prevent compression
    android: {
      verticalPadding: Platform.select({
        ios: undefined,
        android: 2, // Extra padding on Android to match iOS density
      }),
    },
  },
  
  // Platform-specific shadow and elevation
  elevation: {
    card: Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
    button: Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
};
