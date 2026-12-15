import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';

interface DocumentsActionButtonProps {
  uploadedCount: number;
  totalCount: number;
  onPress: () => void;
}

/**
 * Shared Documents action button with a fixed width and top-right absolute count badge.
 */
export default function DocumentsActionButton({
  uploadedCount,
  totalCount,
  onPress,
}: DocumentsActionButtonProps) {
  return (
    <TouchableOpacity
      style={styles.docsBtn}
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={`Documents, ${uploadedCount} of ${totalCount} uploaded`}
    >
      <Ionicons name="document-text-outline" size={15} color={colors.primary} />
      <Text style={styles.docsBtnText} numberOfLines={1}>
        Documents
      </Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>
          {uploadedCount}/{totalCount}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  docsBtn: {
    position: 'relative',
    width: 112,
    flexGrow: 0,
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: 6,
    borderRadius: platform.button.sm.borderRadius,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: 'rgba(79, 93, 255, 0.3)',
  },
  docsBtnText: {
    fontSize: platform.button.sm.fontSize,
    fontWeight: platform.button.sm.fontWeight,
    color: colors.primary,
  },
  badge: {
    position: 'absolute',
    top: -7,
    right: -7,
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: 5,
    minWidth: 26,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#F9FAFB',
  },
  badgeText: {
    fontSize: typography.micro,
    fontWeight: '700',
    color: colors.card,
  },
}));
