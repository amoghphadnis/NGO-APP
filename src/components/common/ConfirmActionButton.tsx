import React from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { platform } from '@/theme/platform';

export type ConfirmActionVariant = 'warning' | 'danger';

interface ConfirmActionButtonProps {
  onConfirm: () => void;
  label: string;
  title: string;
  message: string;
  confirmLabel?: string;
  icon: keyof typeof Ionicons.glyphMap;
  variant?: ConfirmActionVariant;
  disabled?: boolean;
}

const VARIANT_STYLES: Record<
  ConfirmActionVariant,
  { backgroundColor: string; borderColor: string; color: string }
> = {
  warning: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
    color: '#B45309',
  },
  danger: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    color: colors.error,
  },
};

export default function ConfirmActionButton({
  onConfirm,
  label,
  title,
  message,
  confirmLabel = label,
  icon,
  variant = 'danger',
  disabled = false,
}: ConfirmActionButtonProps) {
  const palette = VARIANT_STYLES[variant];

  const handlePress = () => {
    if (disabled) return;

    if (
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      typeof window.confirm === 'function'
    ) {
      if (window.confirm(`${title}\n\n${message}`)) {
        onConfirm();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'No', style: 'cancel' },
      { text: confirmLabel, style: 'destructive', onPress: onConfirm },
    ]);
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: palette.backgroundColor,
          borderColor: palette.borderColor,
        },
        disabled && styles.buttonDisabled,
      ]}
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.7}
      hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <Ionicons name={icon} size={14} color={palette.color} />
      <Text style={[styles.text, { color: palette.color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 32,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
    fontWeight: '600',
  },
});
