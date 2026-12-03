/**
 * Helpers for decimal text inputs (percentages, currency amounts).
 */

/**
 * Strip non-numeric characters, normalizing locale decimal commas (e.g. "85," or "85,5")
 * to "." while still stripping thousands separators (e.g. "1,500.50" -> "1500.50").
 */
export function sanitizeDecimalInput(text: string): string {
  const normalized =
    !text.includes('.') && /^[^,]*,[^,]*$/.test(text) && !/,\d{3}$/.test(text.trim())
      ? text.replace(',', '.')
      : text;
  const digitsAndDots = normalized.replace(/[^0-9.]/g, '');
  const dotIndex = digitsAndDots.indexOf('.');
  if (dotIndex === -1) return digitsAndDots;
  const intPart = digitsAndDots.slice(0, dotIndex);
  const fracPart = digitsAndDots.slice(dotIndex + 1).replace(/\./g, '');
  return `${intPart}.${fracPart}`;
}

/** Parse sanitized input to a number; returns undefined for empty/unparseable text. */
export function parseDecimalInput(text: string): number | undefined {
  const num = parseFloat(text);
  return text === '' || isNaN(num) ? undefined : num;
}

/**
 * Parse digits-only text for React Hook Form numeric fields.
 * Returns `null` (not `undefined`) when empty so RHF `useWatch` does not fall back to `defaultValues`.
 */
export function parseIntegerInput(text: string): number | null {
  const clean = text.replace(/[^0-9]/g, '');
  return clean === '' ? null : parseInt(clean, 10);
}

/** Format a numeric form value for display in a TextInput, treating null/undefined/NaN as empty. */
export function formatNumericValue(value: number | null | undefined): string {
  return value === undefined || value === null || Number.isNaN(value) ? '' : String(value);
}
