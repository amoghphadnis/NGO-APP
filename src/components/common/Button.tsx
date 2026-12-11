import {
  ActivityIndicator,
  Platform,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { colors } from '@/theme/colors';
import { getInterTextStyle, withInterFontStyles } from '@/theme/interFont';
import { ButtonSize, platform } from '@/theme/platform';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'outline';

interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  size?: ButtonSize;
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const VARIANT_COLORS: Record<
  ButtonVariant,
  { backgroundColor: string; borderColor: string; textColor: string }
> = {
  primary: { backgroundColor: colors.primary, borderColor: 'transparent', textColor: '#FFFFFF' },
  secondary: { backgroundColor: '#64748B', borderColor: 'transparent', textColor: '#FFFFFF' },
  success: { backgroundColor: colors.success, borderColor: 'transparent', textColor: '#FFFFFF' },
  danger: { backgroundColor: colors.error, borderColor: 'transparent', textColor: '#FFFFFF' },
  outline: { backgroundColor: '#FFFFFF', borderColor: colors.border, textColor: colors.textPrimary },
};

export default function Button({
  title,
  onPress,
  disabled,
  loading,
  size = 'md',
  variant = 'primary',
  style,
  textStyle,
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);
  const spec = platform.button[size];
  const palette = VARIANT_COLORS[variant];

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          height: spec.height,
          paddingHorizontal: spec.paddingHorizontal,
          borderRadius: spec.borderRadius,
          backgroundColor: palette.backgroundColor,
          borderColor: palette.borderColor,
        },
        style,
        isDisabled && (variant === 'outline' ? styles.disabledOutline : styles.disabled),
        isDisabled && platform.button.disabledFlat,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={isDisabled}
      hitSlop={size === 'sm' ? platform.button.smHitSlop : undefined}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' ? colors.primary : '#FFFFFF'}
          size="small"
        />
      ) : (
        <Text
          numberOfLines={1}
          style={[
            styles.text,
            {
              color: palette.textColor,
              fontSize: spec.fontSize,
              lineHeight: spec.lineHeight,
              ...getInterTextStyle(spec.fontWeight),
            },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  button: {
    borderWidth: 1,
    paddingVertical: 0,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  disabled: {
    backgroundColor: colors.disabled,
    borderColor: 'transparent',
  },
  disabledOutline: {
    opacity: 0.55,
  },
  text: {
    textAlign: 'center',
    ...Platform.select({
      android: {
        includeFontPadding: false,
      },
    }),
  },
}));
