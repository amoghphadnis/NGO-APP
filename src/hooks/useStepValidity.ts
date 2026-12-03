import { FieldValues, UseFormWatch } from 'react-hook-form';
import { z } from 'zod';

/**
 * Evaluates a step's Zod schema silently against the live watched form values
 * so the footer `Next` button accurately reflects validity on initial mount
 * (e.g. when navigating Back to an already-filled step) and during edits,
 * without triggering premature field errors on untouched inputs.
 */
export function useStepValidity<T extends FieldValues>(
  schema: z.ZodTypeAny,
  watch: UseFormWatch<T>,
  transform?: (values: T) => unknown
): boolean {
  const values = watch();
  const payload = transform ? transform(values) : values;
  return schema.safeParse(payload).success;
}
