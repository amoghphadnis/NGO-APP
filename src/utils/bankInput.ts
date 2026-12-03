import { z } from 'zod';

export const BANK_ACCOUNT_MIN_LENGTH = 6;
export const BANK_ACCOUNT_MAX_LENGTH = 16;
export const IFSC_LENGTH = 11;

/** Standard Indian IFSC code: 4 letters + '0' + 6 alphanumeric characters. */
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/** Strips non-digit characters and limits bank account input to at most 16 digits. */
export function sanitizeBankAccountDigits(
  text: string,
  maxLength = BANK_ACCOUNT_MAX_LENGTH
): string {
  return text.replace(/\D/g, '').slice(0, maxLength);
}

/** Uppercases, strips non-alphanumeric characters, and caps IFSC input at 11 characters. */
export function sanitizeIfscInput(text: string): string {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, IFSC_LENGTH);
}

/** Required bank account number Zod schema (digits only, capped at 16 characters). */
export function requiredBankAccountSchema(
  minLength = BANK_ACCOUNT_MIN_LENGTH,
  maxLength = BANK_ACCOUNT_MAX_LENGTH
) {
  return z
    .string()
    .trim()
    .min(1, { message: 'Bank account number is required' })
    .regex(/^\d+$/, { message: 'Bank account number must contain only digits' })
    .min(minLength, {
      message: `Bank account number must be at least ${minLength} digits`,
    })
    .max(maxLength, {
      message: `Bank account number must not exceed ${maxLength} digits`,
    });
}

/** Required IFSC code Zod schema enforcing the 4-letter + 0 + 6-alphanumeric structure. */
export function requiredIfscSchema() {
  return z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      if (!val) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'IFSC code is required',
        });
        return;
      }
      if (val.length !== IFSC_LENGTH) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'IFSC code must be 11 characters (e.g. SBIN0001234)',
        });
        return;
      }
      if (!/^[A-Z]{4}/.test(val)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'First 4 characters must be uppercase bank letters (e.g. SBIN)',
        });
        return;
      }
      if (val[4] !== '0') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '5th character of IFSC code must be 0',
        });
        return;
      }
      if (!/^[A-Z0-9]{6}$/.test(val.slice(5))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Last 6 characters must be alphanumeric branch code',
        });
      }
    });
}
