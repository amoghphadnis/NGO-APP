/**
 * Unified typography scale for the Vidya Poshak app.
 */
export const typography = {
  /** Badges, status pills, KPI labels */
  micro: 11,
  /** Hints, helper text, metadata */
  small: 12,
  /** Table and card rows, secondary text */
  caption: 13,
  /** Default text, form labels, buttons */
  body: 14,
  /** Section and card titles */
  h3: 16,
  /** Modal and screen titles */
  h2: 18,
  /** Page headings (rare) */
  h1: 20,
  /** Large KPI numbers */
  display: 24,
  lineHeight: {
    micro: 14,
    small: 16,
    caption: 18,
    body: 20,
    h3: 22,
    h2: 24,
    h1: 26,
    display: 30,
  },
} as const;

export type TypographyToken = Exclude<keyof typeof typography, 'lineHeight'>;
