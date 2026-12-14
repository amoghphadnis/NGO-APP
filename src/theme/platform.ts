import { Platform } from 'react-native';

import { radius } from './radius';
import { typography } from './typography';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonHitSlop {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface ButtonSizeSpec {
  minHeight: number;
  /** @deprecated Prefer minHeight so enlarged system fonts never clip. */
  height: number;
  paddingHorizontal: number;
  borderRadius: number;
  fontSize: number;
  lineHeight: number;
  fontWeight: '600' | '700';
  iconSize: number;
  hitSlop: ButtonHitSlop;
}

export const BUTTON_SIZES: Record<ButtonSize, ButtonSizeSpec> = {
  // Dense row actions (Edit, Retry, View, Upload) inside >= 44px rows
  xs: {
    minHeight: 28,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    iconSize: 14,
    hitSlop: { top: 10, bottom: 10, left: 6, right: 6 },
  },
  // Compact card, toolbar, header, and filter actions (48px tap target via hitSlop)
  sm: {
    minHeight: 32,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    iconSize: 15,
    hitSlop: { top: 8, bottom: 8, left: 8, right: 8 },
  },
  // Default button for forms, modals, and admin/section actions (48px tap target)
  md: {
    minHeight: 40,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    iconSize: 17,
    hitSlop: { top: 4, bottom: 4, left: 4, right: 4 },
  },
  // Primary CTA per screen (Login, Assign, Confirm — 48px tap target)
  lg: {
    minHeight: 44,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: radius.md,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    iconSize: 18,
    hitSlop: { top: 2, bottom: 2, left: 2, right: 2 },
  },
};

export const platform = {
  // Unified typography scale across iOS, Android, and Web
  normalize: {
    fontSize: {
      display: typography.display,
      h1: typography.h1,
      h2: typography.h2,
      h3: typography.h3,
      body: typography.body,
      caption: typography.caption,
      small: typography.small,
      micro: typography.micro,
    },
    lineHeight: {
      display: typography.lineHeight.display,
      h1: typography.lineHeight.h1,
      h2: typography.lineHeight.h2,
      h3: typography.lineHeight.h3,
      body: typography.lineHeight.body,
      caption: typography.lineHeight.caption,
      small: typography.lineHeight.small,
      micro: typography.lineHeight.micro,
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

  // Standardized button dimensions (minHeight + hitSlop keep tap targets >= 44px without clipping)
  button: {
    ...BUTTON_SIZES,
    smHitSlop: BUTTON_SIZES.sm.hitSlop,
    verticalSmHitSlop: { top: 8, bottom: 8, left: 0, right: 0 },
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
