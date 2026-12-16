import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { APP_TITLES } from '@/config/appContent';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';

interface AppFooterProps {
  compact?: boolean;
}

export default function AppFooter({ compact = false }: AppFooterProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, compact ? spacing.xs : spacing.sm);

  return (
    <View
      style={[
        styles.container,
        compact && styles.compactContainer,
        { paddingBottom: bottomPad },
      ]}
    >
      <View style={styles.links}>
        <TouchableOpacity
          accessibilityRole="link"
          accessibilityLabel={APP_TITLES.privacyPolicy}
          onPress={() => router.push('/legal/privacy' as any)}
          hitSlop={8}
        >
          <Text style={styles.link}>{APP_TITLES.privacyPolicy}</Text>
        </TouchableOpacity>
        <Text style={styles.separator}>•</Text>
        <TouchableOpacity
          accessibilityRole="link"
          accessibilityLabel={APP_TITLES.termsAndConditions}
          onPress={() => router.push('/legal/terms' as any)}
          hitSlop={8}
        >
          <Text style={styles.link}>{APP_TITLES.termsAndConditions}</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.copyright}>Copyright © Vidya Poshak 2026</Text>
    </View>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
    container: {
      width: '100%',
      alignItems: 'center',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      marginTop: spacing.sm,
      paddingTop: spacing.sm + spacing.xs,
      paddingHorizontal: spacing.md,
    },
    compactContainer: {
      marginTop: spacing.xs,
      paddingTop: spacing.sm,
    },
    links: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.xs + 2,
    },
    link: {
      color: colors.primary,
      fontSize: platform.normalize.fontSize.small,
      lineHeight: platform.normalize.lineHeight.small,
      fontWeight: '600',
    },
    separator: {
      color: colors.textSecondary,
      fontSize: platform.normalize.fontSize.small,
    },
    copyright: {
      marginTop: 2,
      fontSize: platform.normalize.fontSize.micro,
      lineHeight: platform.normalize.lineHeight.micro,
      color: colors.textSecondary,
      textAlign: 'center',
    },
  }),
);
