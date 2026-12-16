import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';

interface DashboardErrorCardProps {
  message: string;
  title?: string;
  onRetry: () => void;
}

/** Shared dashboard error card with header icon, message, and separate bottom action row. */
export default function DashboardErrorCard({
  message,
  title = 'Unable to load dashboard',
  onRetry,
}: DashboardErrorCardProps) {
  return (
    <View style={styles.card} accessibilityRole="alert">
      <View style={styles.headerRow}>
        <View style={styles.iconWell}>
          <Ionicons name="alert-circle-outline" size={20} color={colors.error} />
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>

      <Text style={styles.message}>{message}</Text>

      <View style={styles.actionRow}>
        <TouchableOpacity
          onPress={onRetry}
          style={styles.retryButton}
          activeOpacity={0.75}
          hitSlop={platform.button.sm.hitSlop}
          accessibilityRole="button"
          accessibilityLabel="Retry loading dashboard"
        >
          <Ionicons name="refresh-outline" size={16} color="#FFFFFF" />
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: '#FECACA',
      padding: spacing.md,
      marginBottom: spacing.lg,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.04,
          shadowRadius: 4,
        },
        android: { elevation: 1 },
      }),
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    iconWell: {
      width: 32,
      height: 32,
      borderRadius: radius.sm,
      backgroundColor: '#FEF2F2',
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      flex: 1,
      fontSize: platform.normalize.fontSize.h3,
      lineHeight: platform.normalize.lineHeight.h3,
      color: colors.textPrimary,
      fontWeight: '600',
    },
    message: {
      fontSize: platform.normalize.fontSize.body,
      lineHeight: platform.normalize.lineHeight.body,
      color: colors.textSecondary,
    },
    actionRow: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginTop: spacing.sm + spacing.xs,
      paddingTop: spacing.sm + spacing.xs,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    retryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      minHeight: platform.button.sm.minHeight,
      paddingHorizontal: platform.button.sm.paddingHorizontal,
      backgroundColor: colors.error,
      borderRadius: platform.button.sm.borderRadius,
    },
    retryText: {
      color: '#FFFFFF',
      fontSize: platform.button.sm.fontSize,
      fontWeight: platform.button.sm.fontWeight,
    },
  }),
);
