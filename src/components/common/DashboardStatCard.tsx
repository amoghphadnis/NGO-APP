import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';

interface DashboardStatCardProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle?: string;
  count?: number;
  loading?: boolean;
  readOnly?: boolean;
  onPress?: () => void;
}

/** 2-column dashboard metric/action card with top icon well and aligned chevron. */
export default function DashboardStatCard({
  icon,
  title,
  subtitle,
  count,
  loading = false,
  readOnly = false,
  onPress,
}: DashboardStatCardProps) {
  const hasCount = count !== undefined;
  const isInteractive = !readOnly && typeof onPress === 'function';
  const isHighlighted = !hasCount || loading || count > 0;
  const resolvedSubtitle =
    subtitle ??
    (hasCount
      ? loading
        ? 'Loading…'
        : count > 0
          ? 'Pending review'
          : 'All caught up'
      : undefined);

  const content = (
    <>
      <View style={styles.topRow}>
        <View style={[styles.iconWell, isHighlighted ? styles.iconWellActive : styles.iconWellMuted]}>
          <Ionicons
            name={icon}
            size={20}
            color={isHighlighted ? colors.primary : colors.textSecondary}
          />
        </View>
        {isInteractive ? (
          <Ionicons name="chevron-forward" size={16} color={colors.textSubtitle} />
        ) : (
          <View style={styles.readOnlyBadge}>
            <Text style={styles.readOnlyText}>Read only</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        {hasCount && (
          <Text style={[styles.count, !isHighlighted && styles.countMuted]}>
            {loading ? '—' : String(count)}
          </Text>
        )}
        <Text
          style={[styles.title, !hasCount && styles.titleWithoutCount]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {resolvedSubtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {resolvedSubtitle}
          </Text>
        ) : null}
      </View>
    </>
  );

  const label = hasCount
    ? `${title}, ${loading ? 'loading' : count} ${resolvedSubtitle ?? ''}${isInteractive ? '' : ', read only'}`
    : `${title}${isInteractive ? '' : ', read only'}`;

  if (!isInteractive) {
    return (
      <View style={styles.card} accessibilityRole="text" accessibilityLabel={label}>
        {content}
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {content}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: { elevation: 2 },
    }),
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconWell: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWellActive: {
    backgroundColor: colors.brandTint,
  },
  iconWellMuted: {
    backgroundColor: '#F3F4F6',
  },
  body: {
    marginTop: spacing.sm + spacing.xs,
  },
  count: {
    fontSize: platform.normalize.fontSize.h1,
    lineHeight: platform.normalize.lineHeight.h1,
    color: colors.brandNavy,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  countMuted: {
    color: colors.textSubtitle,
  },
  title: {
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    marginTop: 2,
  },
  titleWithoutCount: {
    marginTop: 0,
  },
  subtitle: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.textSecondary,
    marginTop: 2,
  },
  readOnlyBadge: {
    backgroundColor: '#F3F4F6',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 2,
  },
  readOnlyText: {
    fontSize: platform.normalize.fontSize.micro,
    lineHeight: platform.normalize.lineHeight.micro,
    color: colors.textSecondary,
    fontWeight: '500',
  },
}));
