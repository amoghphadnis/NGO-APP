import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { withInterFontStyles } from '@/theme/interFont';

interface ProgressHeaderProps {
  step: number;
  total: number;
  remainingSteps?: number;
}

export default function ProgressHeader({ step, total, remainingSteps }: ProgressHeaderProps) {
  const percentage = (step / total) * 100;
  const remainingLabel =
    remainingSteps !== undefined
      ? ` (${remainingSteps} ${remainingSteps === 1 ? 'step' : 'steps'} remaining)`
      : '';

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Step {step} of {total}
        {remainingLabel}
      </Text>
      <View style={styles.bar}>
        <View style={[styles.fill, { width: `${percentage}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  container: {
    marginBottom: spacing.sm + 4,
  },
  label: {
    marginBottom: spacing.sm,
    color: colors.textSecondary,
    fontSize: typography.caption,
  },
  bar: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: radius.xs,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
}));
