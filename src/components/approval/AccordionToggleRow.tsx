import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';

interface AccordionToggleRowProps {
  expanded: boolean;
  onPress: () => void;
}

/**
 * Shared accordion toggle header with a prominent chevron pill badge for approval cards.
 */
export default function AccordionToggleRow({ expanded, onPress }: AccordionToggleRowProps) {
  return (
    <TouchableOpacity
      style={[styles.toggle, expanded && styles.toggleExpanded]}
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityState={{ expanded }}
    >
      <Text style={styles.toggleText}>
        {expanded ? 'Hide Full Details' : 'More Student Details'}
      </Text>
      <View style={[styles.chevronBadge, expanded && styles.chevronBadgeExpanded]}>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={expanded ? colors.card : colors.primary}
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    backgroundColor: '#F5F7FF',
  },
  toggleExpanded: {
    backgroundColor: '#EEF2FF',
  },
  toggleText: {
    fontSize: platform.normalize.fontSize.small,
    fontWeight: '600',
    color: colors.primary,
  },
  chevronBadge: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    backgroundColor: '#E0E7FF',
    borderWidth: 1,
    borderColor: 'rgba(79, 93, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronBadgeExpanded: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
}));
