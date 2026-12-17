import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import StudentDocumentsModal, {
  StudentDocumentItem,
} from '@/components/approval/StudentDocumentsModal';
import AppFooter from '@/components/common/AppFooter';
import EmptyState from '@/components/common/EmptyState';
import AppTopBar from '@/components/layout/AppTopBar';
import DashboardDrawer, { useDashboardDrawer } from '@/components/layout/DashboardDrawer';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { safeGoBack } from '@/utils/navigateToDashboard';
import { canApproveReject } from '@/utils/roleUtils';

export type RenewalStatusFilter = 'All' | 'Pending' | 'Approved' | 'Rejected';
export type RenewalTabKey = 'normal' | 'imported';

export const RENEWAL_STATUS_FILTERS: readonly RenewalStatusFilter[] = [
  'All',
  'Pending',
  'Approved',
  'Rejected',
];
export const RENEWAL_LAZY_BATCH_SIZE = 5;

export function showRenewalAlert(title: string, message: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

interface RenewalApprovalListShellProps<TItem> {
  title: string;
  totalCount: number;
  filteredCount: number;
  visibleItems: TItem[];
  hasMore: boolean;
  remainingCount: number;
  sortLabel: string;
  onCycleSort: () => void;
  tabs?: {
    activeTab: RenewalTabKey;
    onSwitchTab: (tab: RenewalTabKey) => void;
  };
  search: string;
  searchPlaceholder: string;
  onSearchChange: (text: string) => void;
  statusFilter: RenewalStatusFilter;
  statusCounts: Record<RenewalStatusFilter, number>;
  onStatusFilterChange: (status: RenewalStatusFilter) => void;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  loadingText: string;
  emptyText: string;
  refreshing: boolean;
  onRefresh: () => void;
  onLoadMore: () => void;
  keyExtractor: (item: TItem, index: number) => string;
  renderItem: (item: TItem) => React.ReactElement;
  docsPreview: { studentName: string; documents: StudentDocumentItem[] } | null;
  onCloseDocs: () => void;
  actionModal: {
    studentName: string;
    action: 'approve' | 'reject';
  } | null;
  remark: string;
  onRemarkChange: (text: string) => void;
  onCloseActionModal: () => void;
  onConfirmAction: () => void;
  isMutating: boolean;
  deleteTargetName: string | null;
  onCloseDeleteModal: () => void;
  onConfirmDelete: () => void;
  isDeleting: boolean;
  extraModals?: React.ReactNode;
}

/**
 * Shared screen chrome for Renewal PUC, Professional, and Payana Approval screens.
 * Matches PUC / Payana / House Visit approval layout with NO print or export buttons.
 */
export default function RenewalApprovalListShell<TItem>({
  title,
  totalCount,
  filteredCount,
  visibleItems,
  hasMore,
  remainingCount,
  sortLabel,
  onCycleSort,
  tabs,
  search,
  searchPlaceholder,
  onSearchChange,
  statusFilter,
  statusCounts,
  onStatusFilterChange,
  isLoading,
  isError,
  errorMessage,
  loadingText,
  emptyText,
  refreshing,
  onRefresh,
  onLoadMore,
  keyExtractor,
  renderItem,
  docsPreview,
  onCloseDocs,
  actionModal,
  remark,
  onRemarkChange,
  onCloseActionModal,
  onConfirmAction,
  isMutating,
  deleteTargetName,
  onCloseDeleteModal,
  onConfirmDelete,
  isDeleting,
  extraModals,
}: RenewalApprovalListShellProps<TItem>) {
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const userCanApprove = canApproveReject(user?.Role);
  const drawer = useDashboardDrawer({
    fetchNotifications: hydrated && isLoggedIn && userCanApprove,
  });
  const backFallback = user?.Role === 'Branch Executives' ? '/dashboard' : '/pdashboard';

  if (!userCanApprove) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar
          variant="menu"
          showBack
          onMenuPress={drawer.openDrawer}
          onBackPress={() => safeGoBack(backFallback)}
          badgeCount={drawer.totalPending}
        />
        <View style={styles.centerState}>
          <Ionicons name="lock-closed-outline" size={48} color={colors.textSecondary} />
          <Text style={styles.errorText}>
            You do not have permission to access the approval list.
          </Text>
        </View>
        <AppFooter />
        <DashboardDrawer
          open={drawer.open}
          slideAnim={drawer.slideAnim}
          backdropAnim={drawer.backdropAnim}
          onClose={drawer.closeDrawer}
          onNavigate={drawer.handleNavigate}
          onLogout={drawer.handleLogout}
          user={user}
          dashboard={drawer.dashboard}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppTopBar
        variant="menu"
        showBack
        onMenuPress={drawer.openDrawer}
        onBackPress={() => safeGoBack(backFallback)}
        badgeCount={drawer.totalPending}
      />

      {/* Top Controls Header */}
      <View style={styles.controlsHeader}>
        <View style={styles.titleRow}>
          <View style={styles.titleCol}>
            <Text style={styles.headerTitle}>{title}</Text>
            <Text style={styles.headerSubtitle}>
              {filteredCount === totalCount
                ? `${totalCount} student${totalCount === 1 ? '' : 's'}`
                : `${filteredCount} of ${totalCount} students`}
            </Text>
          </View>

          <TouchableOpacity style={styles.sortChip} onPress={onCycleSort} activeOpacity={0.75}>
            <Text style={styles.sortChipText}>{sortLabel}</Text>
            <Ionicons name="chevron-down" size={14} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {tabs && (
          <View style={styles.segmentedTabs}>
            <TouchableOpacity
              style={[styles.segmentBtn, tabs.activeTab === 'normal' && styles.segmentBtnActive]}
              onPress={() => tabs.onSwitchTab('normal')}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.segmentBtnText,
                  tabs.activeTab === 'normal' && styles.segmentBtnTextActive,
                ]}
              >
                Normal Students
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.segmentBtn,
                tabs.activeTab === 'imported' && styles.segmentBtnActive,
              ]}
              onPress={() => tabs.onSwitchTab('imported')}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.segmentBtnText,
                  tabs.activeTab === 'imported' && styles.segmentBtnTextActive,
                ]}
              >
                Imported Students
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={colors.textSubtitle} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={onSearchChange}
            placeholder={searchPlaceholder}
            placeholderTextColor={colors.textSubtitle}
          />
          {search.length > 0 && (
            <TouchableOpacity
              onPress={() => onSearchChange('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={16} color={colors.textSubtitle} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statusChipsRow}
        >
          {RENEWAL_STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                style={[styles.statusChip, active && styles.statusChipActive]}
                onPress={() => onStatusFilterChange(st)}
                activeOpacity={0.75}
              >
                <Text style={[styles.statusChipText, active && styles.statusChipTextActive]}>
                  {st} ({statusCounts[st]})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main List Body */}
      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{loadingText}</Text>
        </View>
      ) : isError ? (
        <View style={styles.centerState}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={styles.errorText}>{errorMessage || 'Failed to load approval list'}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={visibleItems}
          keyExtractor={keyExtractor}
          renderItem={({ item }) => renderItem(item)}
          contentContainerStyle={styles.listContent}
          onEndReached={onLoadMore}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
            />
          }
          ListFooterComponentStyle={styles.listFooter}
          ListFooterComponent={
            <>
              {hasMore && (
                <TouchableOpacity
                  style={styles.loadMoreBtn}
                  onPress={onLoadMore}
                  activeOpacity={0.75}
                >
                  <Text style={styles.loadMoreText}>Load more ({remainingCount} remaining)</Text>
                </TouchableOpacity>
              )}
              <AppFooter />
            </>
          }
          ListEmptyComponent={<EmptyState icon="document-text-outline" title={emptyText} />}
        />
      )}

      {/* Documents Modal */}
      <StudentDocumentsModal
        visible={!!docsPreview}
        studentName={docsPreview?.studentName}
        documents={docsPreview?.documents}
        onClose={onCloseDocs}
      />

      {/* Approve / Reject Remark Modal */}
      <Modal
        visible={!!actionModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={onCloseActionModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {actionModal?.action === 'approve' ? 'Approve Student' : 'Reject Student'}
            </Text>
            <Text style={styles.modalStudentName}>{actionModal?.studentName || 'Unknown'}</Text>
            <Text style={styles.modalLabel}>Remark</Text>
            <TextInput
              style={styles.modalInput}
              value={remark}
              onChangeText={onRemarkChange}
              placeholder="Enter remark (optional for approve, recommended for reject)"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={onCloseActionModal}
                disabled={isMutating}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  actionModal?.action === 'approve'
                    ? styles.modalApproveBtn
                    : styles.modalRejectBtn,
                ]}
                onPress={onConfirmAction}
                disabled={isMutating}
              >
                {isMutating ? (
                  <ActivityIndicator size="small" color={colors.card} />
                ) : (
                  <Text style={styles.modalActionText}>
                    {actionModal?.action === 'approve' ? 'Approve' : 'Reject'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteTargetName !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={onCloseDeleteModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Delete Student</Text>
            <Text style={styles.modalStudentName}>
              Are you sure you want to delete {deleteTargetName}? This marks the renewal record
              inactive.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={onCloseDeleteModal}
                disabled={isDeleting}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalRejectBtn]}
                onPress={onConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <ActivityIndicator size="small" color={colors.card} />
                ) : (
                  <Text style={styles.modalActionText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {extraModals}

      <DashboardDrawer
        open={drawer.open}
        slideAnim={drawer.slideAnim}
        backdropAnim={drawer.backdropAnim}
        onClose={drawer.closeDrawer}
        onNavigate={drawer.handleNavigate}
        onLogout={drawer.handleLogout}
        user={user}
        dashboard={drawer.dashboard}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  controlsHeader: {
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm + spacing.xs,
    paddingBottom: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs + 2,
  },
  titleCol: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    fontSize: platform.normalize.fontSize.h2,
    lineHeight: platform.normalize.lineHeight.h2,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: platform.normalize.fontSize.small,
    color: colors.textSecondary,
    marginTop: 1,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortChipText: {
    fontSize: typography.small,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  segmentedTabs: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: colors.primary,
  },
  segmentBtnText: {
    fontSize: typography.small,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segmentBtnTextActive: {
    color: colors.card,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    height: 38,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  statusChipsRow: {
    gap: spacing.xs + 2,
    paddingVertical: 2,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  statusChipText: {
    fontSize: typography.micro,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  statusChipTextActive: {
    color: colors.card,
  },
  listContent: {
    flexGrow: 1,
    padding: spacing.md,
    paddingBottom: 0,
  },
  listFooter: {
    marginTop: 'auto',
    marginHorizontal: -spacing.md,
  },
  loadMoreBtn: {
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: 'rgba(79, 93, 255, 0.3)',
    marginTop: spacing.xs,
  },
  loadMoreText: {
    fontSize: typography.small,
    fontWeight: '600',
    color: colors.primary,
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.sm,
    fontSize: platform.normalize.fontSize.body,
    color: colors.textSecondary,
  },
  errorText: {
    marginTop: spacing.md,
    fontSize: platform.normalize.fontSize.body,
    color: colors.error,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: spacing.lg,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    backgroundColor: colors.primary,
    borderRadius: platform.button.sm.borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtnText: {
    color: colors.card,
    fontSize: platform.button.sm.fontSize,
    fontWeight: platform.button.sm.fontWeight,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: platform.normalize.fontSize.h2,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  modalStudentName: {
    fontSize: platform.normalize.fontSize.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  modalLabel: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    fontSize: platform.normalize.fontSize.body,
    color: colors.textPrimary,
    minHeight: 80,
    marginBottom: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  modalBtn: {
    flex: 1,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    borderRadius: platform.button.md.borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtn: {
    backgroundColor: colors.disabled,
  },
  modalCancelText: {
    color: colors.textPrimary,
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
  },
  modalApproveBtn: {
    backgroundColor: colors.success,
  },
  modalRejectBtn: {
    backgroundColor: colors.error,
  },
  modalActionText: {
    color: colors.card,
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
  },
}));
