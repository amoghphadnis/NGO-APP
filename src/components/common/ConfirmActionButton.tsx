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
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { platform } from '@/theme/platform';
import { withInterFontStyles } from '@/theme/interFont';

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
      hitSlop={platform.button.smHitSlop}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <Ionicons name={icon} size={platform.button.sm.iconSize} color={palette.color} />
      <Text numberOfLines={1} style={[styles.text, { color: palette.color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: platform.button.sm.fontSize,
    lineHeight: platform.button.sm.lineHeight,
    fontWeight: platform.button.sm.fontWeight,
  },
}));
