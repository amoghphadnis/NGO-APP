import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';

export interface AppBottomSheetModalProps {
  visible: boolean;
  onRequestClose: () => void;
  animationType?: 'slide' | 'fade' | 'none';
  onBackdropPress?: () => void;
  sheetStyle?: StyleProp<ViewStyle>;
  footer?: React.ReactNode;
  footerStyle?: StyleProp<ViewStyle>;
  avoidKeyboard?: boolean;
  children: React.ReactNode;
}

/**
 * Shared bottom-sheet modal shell that handles Android edge-to-edge safe-area insets
 * (status bar + 3-button/gesture navigation bar) and keyboard avoidance.
 */
export default function AppBottomSheetModal({
  visible,
  onRequestClose,
  animationType = 'slide',
  onBackdropPress,
  sheetStyle,
  footer,
  footerStyle,
  avoidKeyboard = true,
  children,
}: AppBottomSheetModalProps) {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, spacing.md);

  const sheetContent = (
    <View
      style={[
        styles.sheet,
        !footer && insets.bottom > 0 && { paddingBottom: insets.bottom },
        sheetStyle,
      ]}
    >
      {children}
      {footer ? (
        <View style={[styles.footer, { paddingBottom: bottomInset }, footerStyle]}>
          {footer}
        </View>
      ) : null}
    </View>
  );

  const containerStyle = [styles.backdrop, { paddingTop: insets.top }];

  return (
    <Modal
      visible={visible}
      transparent
      animationType={animationType}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onRequestClose}
    >
      {avoidKeyboard ? (
        <KeyboardAvoidingView
          style={containerStyle}
          behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        >
          {onBackdropPress ? (
            <Pressable style={StyleSheet.absoluteFill} onPress={onBackdropPress} />
          ) : null}
          {sheetContent}
        </KeyboardAvoidingView>
      ) : (
        <View style={containerStyle}>
          {onBackdropPress ? (
            <Pressable style={StyleSheet.absoluteFill} onPress={onBackdropPress} />
          ) : null}
          {sheetContent}
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '92%',
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    overflow: 'hidden',
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
});
