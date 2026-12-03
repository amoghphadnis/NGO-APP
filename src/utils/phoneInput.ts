import { z } from 'zod';

/** Indian 10-digit mobile number pattern (starts with 6-9). */
export const MOBILE_REGEX = /^[6-9]\d{9}$/;

/** 10-digit numeric contact number pattern (allows STD landline numbers starting with 0). */
export const PHONE_10_DIGITS_REGEX = /^\d{10}$/;

/** Restricts text input to at most 10 numeric digits. */
export function sanitizePhoneDigits(text: string, maxLength = 10): string {
  return text.replace(/\D/g, '').slice(0, maxLength);
}

/** Required 10-digit mobile number Zod schema. */
export function requiredMobileSchema(message = 'Enter a valid 10-digit mobile number') {
  return z.string().regex(MOBILE_REGEX, { message });
}

/** Optional 10-digit mobile number Zod schema (allows empty string or undefined). */
export function optionalMobileSchema(message = 'Enter a valid 10-digit alternate number') {
  return z
    .string()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || MOBILE_REGEX.test(val), { message });
}

/** Required 10-digit numeric contact number Zod schema. */
export function requiredPhone10Schema(message = 'Enter a valid 10-digit contact number') {
  return z.string().regex(PHONE_10_DIGITS_REGEX, { message });
}

/** Optional 10-digit numeric contact number Zod schema (allows empty string or undefined). */
export function optionalPhone10Schema(message = 'Enter a valid 10-digit contact number') {
  return z
    .string()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || PHONE_10_DIGITS_REGEX.test(val), { message });
}

export const DISTINCT_PHONE_ERROR =
  'Alternate number must be different from primary number';

/**
 * Zod `.superRefine` check ensuring alternate number (when provided) is
 * different from the primary/WhatsApp number.
 */
export function addDistinctAlternatePhoneCheck<T extends Record<string, any>>(
  primaryKey: keyof T & string,
  alternateKey: keyof T & string,
  message = DISTINCT_PHONE_ERROR
) {
  return (data: T, ctx: z.RefinementCtx) => {
    const primary = String(data[primaryKey] ?? '').trim();
    const alternate = String(data[alternateKey] ?? '').trim();
    if (primary && alternate && primary === alternate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message,
        path: [alternateKey],
      });
    }
  };
}

/**
 * Resolves the inline error message for an alternate phone field immediately as
 * the user types either number, without waiting for remaining form fields on the
 * step to become valid before Zod's `.superRefine()` runs.
 */
export function resolveAlternatePhoneError(
  primary: string | undefined,
  alternate: string | undefined,
  fieldError?: string
): string | undefined {
  const p = String(primary ?? '').trim();
  const a = String(alternate ?? '').trim();
  if (p && a && p === a) {
    return DISTINCT_PHONE_ERROR;
  }
  if (fieldError === DISTINCT_PHONE_ERROR) {
    return undefined;
  }
  return fieldError;
}
