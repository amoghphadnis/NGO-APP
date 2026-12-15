/**
 * Standardized border-radius scale for the Vidya Poshak app.
 */
export const radius = {
  /** Progress bars, dividers */
  xs: 4,
  /** Badges, chips, tags, icon wells */
  sm: 6,
  /** Buttons (all sizes), inputs, cards, banners */
  md: 8,
  /** Bottom sheets and dialogs only */
  lg: 10,
  /** True circles only: avatars, dots, radios, FABs */
  full: 999,
} as const;

export type RadiusToken = keyof typeof radius;
