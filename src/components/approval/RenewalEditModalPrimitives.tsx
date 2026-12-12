import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { DocumentFile } from '@/types/documents';

interface RenewalEditModalSheetProps {
  visible: boolean;
  title: string;
  subtitle: string;
  isLoading: boolean;
  loadError: unknown;
  isSaving: boolean;
  onRetry: () => void;
  onClose: () => void;
  onSave: () => void;
  children: React.ReactNode;
}

export function RenewalEditModalSheet({
  visible,
  title,
  subtitle,
  isLoading,
  loadError,
  isSaving,
  onRetry,
  onClose,
  onSave,
  children,
}: RenewalEditModalSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <SafeAreaProvider>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerTitleCol}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              disabled={isSaving}
              accessibilityLabel="Close edit modal"
            >
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View style={styles.centerBox}>
              {loadError ? (
                <>
                  <Ionicons name="alert-circle-outline" size={40} color={colors.error} />
                  <Text style={styles.errorText}>
                    {(loadError as any)?.message || 'Failed to load student details'}
                  </Text>
                  <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
                    <Text style={styles.retryBtnText}>Retry</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text style={styles.loadingText}>Loading student details...</Text>
                </>
              )}
            </View>
          ) : (
            <>
              <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
                {children}
              </ScrollView>

              <SafeAreaView edges={['bottom']} style={styles.footer}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={onClose}
                  disabled={isSaving}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={onSave}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <ActivityIndicator size="small" color={colors.card} />
                  ) : (
                    <Text style={styles.saveBtnText}>Save Changes</Text>
                  )}
                </TouchableOpacity>
              </SafeAreaView>
            </>
          )}
        </View>
      </View>
      </SafeAreaProvider>
    </Modal>
  );
}

export function RenewalEditSectionTitle({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

interface RenewalDocUploadRowProps {
  label: string;
  picked?: DocumentFile;
  existingPath?: string | null;
  disabled?: boolean;
  onPress: () => void;
}

export function RenewalDocUploadRow({
  label,
  picked,
  existingPath,
  disabled,
  onPress,
}: RenewalDocUploadRowProps) {
  const existingName = existingPath ? existingPath.split('/').pop() || existingPath : null;
  return (
    <View style={styles.docUploadRow}>
      <View style={styles.docInfoCol}>
        <Text style={styles.docLabel}>{label}</Text>
        <Text style={styles.docFileName} numberOfLines={1}>
          {picked
            ? `New: ${picked.name}`
            : existingName
              ? `Current: ${existingName}`
              : 'Not uploaded'}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.uploadBtn}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.75}
      >
        <Ionicons name="cloud-upload-outline" size={14} color={colors.primary} />
        <Text style={styles.uploadBtnText}>
          {picked ? 'Change' : existingName ? 'Replace' : 'Upload'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '92%',
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  headerTitleCol: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: platform.normalize.fontSize.h3,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: platform.normalize.fontSize.small,
    color: colors.textSecondary,
    marginTop: 1,
  },
  closeBtn: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: platform.normalize.fontSize.body,
    color: colors.textSecondary,
  },
  errorText: {
    fontSize: platform.normalize.fontSize.body,
    color: colors.error,
    textAlign: 'center',
  },
  retryBtn: {
    height: platform.button.sm.height,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    borderRadius: platform.button.sm.borderRadius,
    backgroundColor: colors.primary,
    justifyContent: 'center',
  },
  retryBtnText: {
    color: colors.card,
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '700',
    color: colors.brandNavy,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.sm,
    marginBottom: 2,
  },
  docUploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    padding: spacing.sm + 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  docInfoCol: {
    flex: 1,
    minWidth: 0,
  },
  docLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  docFileName: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: 'rgba(79, 93, 255, 0.3)',
  },
  uploadBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  cancelBtn: {
    flex: 1,
    height: platform.button.md.height,
    borderRadius: platform.button.md.borderRadius,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: platform.button.md.fontSize,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  saveBtn: {
    flex: 1,
    height: platform.button.md.height,
    borderRadius: platform.button.md.borderRadius,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: platform.button.md.fontSize,
    fontWeight: '600',
    color: colors.card,
  },
}));
