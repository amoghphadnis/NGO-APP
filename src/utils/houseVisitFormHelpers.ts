export const HOUSE_VISIT_STEPS = [
  { step: 1, title: 'Basic Details' },
  { step: 2, title: 'Housing & Social' },
  { step: 3, title: 'Family & Income' },
  { step: 4, title: 'Land, Education & Debt' },
  { step: 5, title: 'Health, Assets & Development' },
  { step: 6, title: 'Assessment & Approval' },
] as const;

/** Enforces single selection while preserving string[] form state for API serialization. */
export function applySingleArrayValue(current: string[], value: string): string[] {
  return current[0] === value ? [] : [value];
}

/** Handles multi-select extracurricular choices with mutual exclusion for "No Participation". */
export function applyExtracurricularToggle(current: string[], value: string): string[] {
  if (value === 'No Participation') {
    return current.includes('No Participation') ? [] : ['No Participation'];
  }
  const withoutNone = current.filter((v) => v !== 'No Participation');
  return withoutNone.includes(value)
    ? withoutNone.filter((v) => v !== value)
    : [...withoutNone, value];
}
