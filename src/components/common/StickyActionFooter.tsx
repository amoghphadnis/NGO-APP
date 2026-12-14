import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '@/components/common/Button';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';

interface StickyActionFooterProps {
  onBack?: () => void;
  onNext?: () => void;
  backLabel?: string;
  nextLabel?: string;
  nextDisabled?: boolean;
  backDisabled?: boolean;
  showBack?: boolean;
  showNext?: boolean;
  loading?: boolean;
}

export default function StickyActionFooter({
  onBack,
  onNext,
  backLabel = 'Back',
  nextLabel = 'Next',
  nextDisabled = false,
  backDisabled = false,
  showBack = true,
  showNext = true,
  loading = false,
}: StickyActionFooterProps) {
  return (
    <SafeAreaView 
      style={styles.safeArea}
      edges={['bottom']}
    >
      <View style={styles.container}>
        {showBack && (
          <Button
            title={backLabel}
            size="md"
            variant="primary"
            onPress={onBack || (() => {})}
            disabled={backDisabled}
            style={styles.backButton}
          />
        )}
        
        {showNext && (
          <Button
            title={nextLabel}
            size="md"
            variant="success"
            onPress={onNext || (() => {})}
            disabled={nextDisabled}
            loading={loading}
            style={styles.nextButton}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  container: {
    flexDirection: 'row',
    paddingHorizontal: platform.spacing.footerPadding,
    paddingVertical: platform.spacing.footerPadding,
    gap: 12,
    minHeight: platform.button.md.minHeight + (platform.spacing.footerPadding * 2),
  },
  backButton: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  nextButton: {
    flex: 1,
    backgroundColor: '#16A34A',
  },
});
