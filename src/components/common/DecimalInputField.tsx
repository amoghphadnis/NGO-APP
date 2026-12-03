import { formatNumericValue, parseDecimalInput, sanitizeDecimalInput } from '@/utils/decimalInput';
import React, { useEffect, useState } from 'react';
import VPInputField from './VPInputField';

type VPInputFieldProps = React.ComponentProps<typeof VPInputField>;

interface DecimalInputFieldProps extends Omit<VPInputFieldProps, 'value' | 'onChangeText' | 'keyboardType'> {
  /** Numeric form value. Display text is kept raw so intermediate input like "85." isn't swallowed. */
  value?: number | null;
  onChangeValue: (value: number | null | undefined) => void;
}

/**
 * Numeric input that supports decimals. Wraps VPInputField with a raw-text
 * buffer and decimal keyboard hints across Android, iOS, and Web.
 * Emits `null` when cleared so React Hook Form does not fall back to `defaultValues`.
 */
export default function DecimalInputField({ value, onChangeValue, ...rest }: DecimalInputFieldProps) {
  const [text, setText] = useState(formatNumericValue(value));

  useEffect(() => {
    const normalizedProp = value ?? undefined;
    if (parseDecimalInput(text) !== normalizedProp) {
      setText(formatNumericValue(value));
    }
  }, [value, text]);

  return (
    <VPInputField
      {...rest}
      value={text}
      keyboardType="decimal-pad"
      inputMode="decimal"
      onChangeText={(t) => {
        const clean = sanitizeDecimalInput(t);
        setText(clean);
        onChangeValue(parseDecimalInput(clean) ?? null);
      }}
    />
  );
}
