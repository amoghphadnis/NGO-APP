import { radius } from './radius';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
  xxxxl: 56,
  
  // Global form spacing rules - MANDATORY across all screens
  form: {
    screenHorizontal: 20,
    sectionSpacing: 24,
    fieldSpacing: 20,
    labelSpacing: 8,
    cardPadding: 20,
    footerPadding: 16,
    borderRadius: radius.md,
    scrollViewBottomPadding: 140, // Critical: Ensure footer never overlaps content
  },
};
