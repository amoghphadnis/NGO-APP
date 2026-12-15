import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Platform, StyleSheet, Text, TouchableOpacity } from 'react-native';

import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { withInterFontStyles } from '@/theme/interFont';

/** Prompt the user to confirm before logging out. */
export function confirmLogout(onConfirm: () => void): void {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.confirm === 'function') {
    if (window.confirm('Are you sure you want to log out?')) {
      onConfirm();
    }
    return;
  }

  Alert.alert('Logout', 'Are you sure you want to log out?', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Logout', style: 'destructive', onPress: onConfirm },
  ]);
}

interface LogoutButtonProps {
  onLogout: () => void;
}

/** Compact pill button used in dashboard profile headers to trigger confirmed logout. */
export default function LogoutButton({ onLogout }: LogoutButtonProps) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={() => confirmLogout(onLogout)}
      activeOpacity={0.75}
      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      accessibilityRole="button"
      accessibilityLabel="Logout"
    >
      <Ionicons name="log-out-outline" size={16} color={colors.error} />
      <Text style={styles.label}>Logout</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + spacing.xs,
    paddingVertical: spacing.xs + 2,
    minHeight: 36,
  },
  label: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.error,
    fontWeight: '600',
  },
}));
