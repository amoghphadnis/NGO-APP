import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps, Platform } from 'react-native';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { a11yPatterns } from '@/utils/accessibility';
import { sanitizePhoneDigits } from '@/utils/phoneInput';

interface VPInputFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  successText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  secureTextEntry?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  maxLength?: number;
  multiline?: boolean;
  editable?: boolean;
  prefix?: string;
  suffix?: string;
  required?: boolean;
  disabled?: boolean;
}

export default function VPInputField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  successText,
  leftIcon,
  rightIcon,
  secureTextEntry,
  keyboardType,
  maxLength,
  multiline,
  editable,
  prefix,
  suffix,
  required,
  disabled,
  ...textInputProps
}: VPInputFieldProps) {
  const hasError = !!error;
  const hasSuccess = !!successText && !hasError;
  const isPhoneInput = keyboardType === 'phone-pad';
  const effectiveMaxLength = maxLength ?? (isPhoneInput ? 10 : undefined);
  const handleChangeText = (text: string) => {
    if (!onChangeText) return;
    onChangeText(isPhoneInput ? sanitizePhoneDigits(text, effectiveMaxLength ?? 10) : text);
  };

  return (
    <View style={styles.container}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}

      <View style={[
        styles.inputContainer,
        multiline ? styles.inputContainerMultiline : styles.inputContainerSingle,
        hasError && styles.inputContainerError,
        hasSuccess && styles.inputContainerSuccess,
        disabled && styles.inputContainerDisabled,
      ]}>
        {leftIcon ? <View style={styles.iconContainer}>{leftIcon}</View> : null}
        
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}

        <TextInput
          value={value ?? ''}
          onChangeText={handleChangeText}
          placeholder={placeholder}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          maxLength={effectiveMaxLength}
          multiline={multiline}
          editable={!disabled && editable !== false}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            disabled && styles.inputDisabled,
          ]}
          placeholderTextColor={colors.textSecondary}
          accessible={true}
          accessibilityLabel={label ? `${label}${required ? ', required field' : ''}${error ? `, error: ${error}` : ''}` : ''}
          accessibilityHint={`Enter ${label?.toLowerCase() || 'value'}`}
          {...Platform.select({
            android: {
              textAlignVertical: (multiline ? 'top' : 'center') as 'top' | 'center',
              includeFontPadding: false,
            },
          })}
          {...textInputProps}
        />

        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
        
        {rightIcon ? <View style={styles.iconContainer}>{rightIcon}</View> : null}
      </View>

      {hasError ? <Text style={styles.error}>{error}</Text> : null}
      {!hasError && helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
      {hasSuccess && successText ? <Text style={styles.success}>{successText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  container: {
    marginBottom: platform.spacing.fieldSpacing,
  },
  label: {
    marginBottom: platform.spacing.labelSpacing,
    color: colors.textPrimary,
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    fontWeight: '600',
  },
  required: {
    color: colors.error,
    fontWeight: '700',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: platform.input.borderRadius,
    backgroundColor: colors.card,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  inputContainerSingle: {
    height: platform.input.height,
  },
  inputContainerMultiline: {
    minHeight: platform.input.multilineMinHeight,
    alignItems: 'flex-start',
  },
  inputContainerError: {
    borderColor: colors.error,
    borderWidth: 2,
  },
  inputContainerSuccess: {
    borderColor: colors.success,
  },
  inputContainerDisabled: {
    backgroundColor: colors.disabled,
    opacity: 0.6,
  },
  iconContainer: {
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 40,
  },
  prefix: {
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    color: colors.textSecondary,
    paddingHorizontal: platform.input.paddingHorizontal,
  },
  suffix: {
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    color: colors.textSecondary,
    paddingHorizontal: platform.input.paddingHorizontal,
  },
  input: {
    flex: 1,
    height: platform.input.height,
    paddingVertical: platform.input.paddingVertical,
    paddingHorizontal: platform.input.paddingHorizontal,
    color: colors.textPrimary,
    fontSize: platform.input.fontSize,
    lineHeight: platform.input.lineHeight,
    ...Platform.select({
      android: {
        textAlignVertical: 'center',
        includeFontPadding: false,
      },
    }),
  },
  inputMultiline: {
    height: undefined,
    minHeight: platform.input.multilineMinHeight,
    paddingVertical: platform.input.multilinePaddingVertical,
    textAlignVertical: 'top',
  },
  inputDisabled: {
    color: colors.textSecondary,
  },
  error: {
    marginTop: platform.spacing.labelSpacing,
    color: colors.error,
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
  },
  helper: {
    marginTop: platform.spacing.labelSpacing,
    color: colors.textSecondary,
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
  },
  success: {
    marginTop: platform.spacing.labelSpacing,
    color: colors.success,
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
  },
}));
