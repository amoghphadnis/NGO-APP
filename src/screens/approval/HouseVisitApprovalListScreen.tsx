/**
 * House Visit Approval List Screen
 *
 * Displays the house visit manager-approval grid for a given program matching
 * the approval card UX (PUC / Professional / Semi Professional):
 * - Back + Menu header with slide-out navigation drawer
 * - Live search, status filter chips, sorting, and progressive lazy loading (5 per batch)
 * - Expandable 4-part cards carrying BOTH Manager ApproveStatus and VolunteerApprovalStatus
 * - Uploaded House Photo & House Visit Link viewer modal
 * - Approve / Reject with Remark (including reversible decisions), soft Delete confirmation,
 *   and Edit navigation to /housevisit/edit
 *
 * Roles:
 *   Program Manager / Admin / Admin(CEO) / Branch Executives → district-filtered access
 *   Volunteer                                                → blocked
 */

import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HouseVisitApprovalApi } from '@/api/approval/houseVisitApprovalApi';
import HouseVisitApprovalCard from '@/components/approval/HouseVisitApprovalCard';
import StudentDocumentsModal, {
  buildHouseVisitDocuments,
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
import { HouseVisitApprovalItem } from '@/types/houseVisitApproval';
import { safeGoBack } from '@/utils/navigateToDashboard';
import { canApproveReject } from '@/utils/roleUtils';

export interface HouseVisitApprovalScreenProps {
  title: string;
  api: HouseVisitApprovalApi;
}

type StatusFilter = 'All' | 'Pending' | 'Approved' | 'Rejected';
type SortKey = 'default' | 'name' | 'date' | 'income';

const STATUS_FILTERS: readonly StatusFilter[] = ['All', 'Pending', 'Approved', 'Rejected'];
const SORT_OPTIONS: readonly { key: SortKey; label: string }[] = [
  { key: 'default', label: 'Sort: Default' },
  { key: 'name', label: 'Sort: Name' },
  { key: 'date', label: 'Sort: Visit Date' },
  { key: 'income', label: 'Sort: Income Low' },
];
const LAZY_BATCH_SIZE = 5;

function getNormalizedStatus(status: string | null | undefined): 'Pending' | 'Approved' | 'Rejected' {
  const lower = (status || '').trim().toLowerCase();
  if (lower === 'approved') return 'Approved';
  if (lower === 'rejected') return 'Rejected';
  return 'Pending';
}

export default function HouseVisitApprovalListScreen({
  title,
  api,
}: HouseVisitApprovalScreenProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const userCanApprove = canApproveReject(user?.Role);
  const backFallback = user?.Role === 'Branch Executives' ? '/dashboard' : '/pdashboard';
  const drawer = useDashboardDrawer({ fetchNotifications: hydrated && isLoggedIn && userCanApprove });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const [visibleCount, setVisibleCount] = useState<number>(LAZY_BATCH_SIZE);
  const [refreshing, setRefreshing] = useState(false);

  const [docsItem, setDocsItem] = useState<HouseVisitApprovalItem | null>(null);
  const [actionModal, setActionModal] = useState<{
    item: HouseVisitApprovalItem;
    action: 'approve' | 'reject';
  } | null>(null);
  const [remark, setRemark] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<HouseVisitApprovalItem | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const { data: items, isLoading, isError, error, refetch } = useQuery({
    queryKey: api.queryKeys.list,
    queryFn: () => api.getList(),
    enabled: hydrated && isLoggedIn && userCanApprove,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: [api.invalidatePrefix] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const approveMutation = useMutation({
    mutationFn: ({ id, remark: r }: { id: number; remark?: string }) => api.approve(id, r),
    onSuccess: (res) => {
      invalidateAll();
      setActionModal(null);
      setRemark('');
      setToast({ type: 'success', message: res?.message || 'House Visit Approved Successfully' });
    },
    onError: (err: any) => {
      setToast({ type: 'error', message: err?.message || 'Failed to approve house visit' });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, remark: r }: { id: number; remark?: string }) => api.reject(id, r),
    onSuccess: (res) => {
      invalidateAll();
      setActionModal(null);
      setRemark('');
      setToast({ type: 'success', message: res?.message || 'House Visit Rejected Successfully' });
    },
    onError: (err: any) => {
      setToast({ type: 'error', message: err?.message || 'Failed to reject house visit' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(id),
    onSuccess: (res) => {
      invalidateAll();
      setDeleteTarget(null);
      setToast({ type: 'success', message: res?.message || 'House Visit Deleted Successfully' });
    },
    onError: (err: any) => {
      setToast({ type: 'error', message: err?.message || 'Failed to delete house visit' });
    },
  });

  const rawItems = useMemo(() => items ?? [], [items]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      All: rawItems.length,
      Pending: 0,
      Approved: 0,
      Rejected: 0,
    };
    for (const item of rawItems) {
      counts[getNormalizedStatus(item.approveStatus)] += 1;
    }
    return counts;
  }, [rawItems]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = rawItems.filter((item) => {
      if (statusFilter !== 'All' && getNormalizedStatus(item.approveStatus) !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const raw = item.raw;
      const place = raw && 'Place' in raw ? raw.Place || '' : '';
      const taluka = raw && 'Taluka' in raw ? raw.Taluka || '' : '';
      return (
        (item.studentName || '').toLowerCase().includes(q) ||
        (item.courseInstitution || '').toLowerCase().includes(q) ||
        (item.district || '').toLowerCase().includes(q) ||
        place.toLowerCase().includes(q) ||
        taluka.toLowerCase().includes(q) ||
        (item.fieldSupervisorName || '').toLowerCase().includes(q) ||
        (raw?.Address || '').toLowerCase().includes(q) ||
        (item.rejectionRemark || '').toLowerCase().includes(q)
      );
    });

    if (sortKey === 'default') return filtered;

    return [...filtered].sort((a, b) => {
      if (sortKey === 'name') {
        return (a.studentName || '').localeCompare(b.studentName || '');
      }
      if (sortKey === 'date') {
        return (b.visitDate || '').localeCompare(a.visitDate || '');
      }
      const incA = a.raw?.AverageIncome ?? Number.MAX_SAFE_INTEGER;
      const incB = b.raw?.AverageIncome ?? Number.MAX_SAFE_INTEGER;
      return incA - incB;
    });
  }, [rawItems, search, statusFilter, sortKey]);

  const visibleItems = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;

  const handleLoadMore = () => {
    if (!hasMore) return;
    setVisibleCount((prev) => Math.min(prev + LAZY_BATCH_SIZE, filteredAndSorted.length));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setVisibleCount(LAZY_BATCH_SIZE);
    await refetch();
    setRefreshing(false);
  };

  const openApprove = (item: HouseVisitApprovalItem) => {
    setRemark(item.rejectionRemark || '');
    setActionModal({ item, action: 'approve' });
  };

  const openReject = (item: HouseVisitApprovalItem) => {
    setRemark('');
    setActionModal({ item, action: 'reject' });
  };

  const handleEdit = (item: HouseVisitApprovalItem) => {
    router.push(
      `/housevisit/edit?houseVisitId=${item.id}&program=${api.program}&source=${api.program}&studentId=${item.studentId}&studentName=${encodeURIComponent(item.studentName || '')}` as any
    );
  };

  const handleConfirm = () => {
    if (!actionModal) return;
    const { item, action } = actionModal;
    if (action === 'approve') {
      approveMutation.mutate({ id: item.id, remark: remark.trim() || undefined });
    } else {
      rejectMutation.mutate({ id: item.id, remark: remark.trim() || undefined });
    }
  };

  const cycleSort = () => {
    const idx = SORT_OPTIONS.findIndex((o) => o.key === sortKey);
    const next = SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length];
    setSortKey(next.key);
    setVisibleCount(LAZY_BATCH_SIZE);
  };

  const isMutating =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    deleteMutation.isPending;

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
            You do not have permission to access the house visit approval list.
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
              {filteredAndSorted.length === rawItems.length
                ? `${rawItems.length} house visit${rawItems.length === 1 ? '' : 's'}`
                : `${filteredAndSorted.length} of ${rawItems.length} house visits`}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.sortChip}
            onPress={cycleSort}
            activeOpacity={0.75}
          >
            <Text style={styles.sortChipText}>
              {SORT_OPTIONS.find((o) => o.key === sortKey)?.label}
            </Text>
            <Ionicons name="chevron-down" size={14} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Search Input */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={colors.textSubtitle} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={(text) => {
              setSearch(text);
              setVisibleCount(LAZY_BATCH_SIZE);
            }}
            placeholder="Search student, course, district, supervisor..."
            placeholderTextColor={colors.textSubtitle}
          />
          {search.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearch('');
                setVisibleCount(LAZY_BATCH_SIZE);
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={16} color={colors.textSubtitle} />
            </TouchableOpacity>
          )}
        </View>

        {/* Status Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statusChipsRow}
        >
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                style={[styles.statusChip, active && styles.statusChipActive]}
                onPress={() => {
                  setStatusFilter(st);
                  setVisibleCount(LAZY_BATCH_SIZE);
                }}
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

      {/* Inline Toast Banner */}
      {toast && (
        <View
          style={[
            styles.toastBanner,
            toast.type === 'error' ? styles.toastError : styles.toastSuccess,
          ]}
        >
          <Ionicons
            name={toast.type === 'error' ? 'alert-circle' : 'checkmark-circle'}
            size={18}
            color="#FFFFFF"
          />
          <Text style={styles.toastText}>{toast.message}</Text>
          <TouchableOpacity
            onPress={() => setToast(null)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}

      {/* Main List Body */}
      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading house visit approvals...</Text>
        </View>
      ) : isError ? (
        <View style={styles.centerState}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={styles.errorText}>
            {(error as any)?.message || 'Failed to load house visit approvals'}
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={handleRefresh}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={visibleItems}
          keyExtractor={(item, idx) => `${item.id}-${idx}`}
          renderItem={({ item }) => (
            <HouseVisitApprovalCard
              item={item}
              program={api.program}
              canApprove={userCanApprove}
              isMutating={isMutating}
              onViewDocuments={setDocsItem}
              onApprove={openApprove}
              onReject={openReject}
              onEdit={handleEdit}
              onDelete={setDeleteTarget}
            />
          )}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
            />
          }
          ListFooterComponentStyle={styles.listFooter}
          ListFooterComponent={
            <>
              {hasMore && (
                <TouchableOpacity
                  style={styles.loadMoreBtn}
                  onPress={handleLoadMore}
                  activeOpacity={0.75}
                >
                  <Text style={styles.loadMoreText}>
                    Load more ({filteredAndSorted.length - visibleCount} remaining)
                  </Text>
                </TouchableOpacity>
              )}
              <AppFooter />
            </>
          }
          ListEmptyComponent={
            <EmptyState
              icon="home-outline"
              title={
                search || statusFilter !== 'All'
                  ? 'No house visits match your filter'
                  : 'No house visits found'
              }
            />
          }
        />
      )}

      {/* House Photo & Visit Link Viewer Modal */}
      <StudentDocumentsModal
        visible={!!docsItem}
        studentName={docsItem?.studentName}
        documents={docsItem ? buildHouseVisitDocuments(docsItem, api.program) : undefined}
        onClose={() => setDocsItem(null)}
      />

      {/* Approve / Reject Remark Modal */}
      <Modal
        visible={!!actionModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setActionModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {actionModal?.action === 'approve' ? 'Approve House Visit' : 'Reject House Visit'}
            </Text>
            <Text style={styles.modalStudentName}>{actionModal?.item.studentName}</Text>
            <Text style={styles.modalLabel}>Remark</Text>
            <TextInput
              style={styles.modalInput}
              value={remark}
              onChangeText={setRemark}
              placeholder="Enter remark (optional for approve, recommended for reject)"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={() => {
                  setActionModal(null);
                  setRemark('');
                }}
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
                onPress={handleConfirm}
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
        visible={!!deleteTarget}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setDeleteTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Delete House Visit</Text>
            <Text style={styles.modalStudentName}>
              Are you sure you want to delete house visit for {deleteTarget?.studentName}? This action cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={() => setDeleteTarget(null)}
                disabled={deleteMutation.isPending}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalRejectBtn]}
                onPress={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? (
                  <ActivityIndicator size="small" color={colors.card} />
                ) : (
                  <Text style={styles.modalActionText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
    gap: spacing.sm,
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
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortChipText: {
    fontSize: typography.small,
    fontWeight: '600',
    color: colors.textPrimary,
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
    borderRadius: radius.md,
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
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  toastSuccess: {
    backgroundColor: colors.brandNavy,
  },
  toastError: {
    backgroundColor: colors.error,
  },
  toastText: {
    flex: 1,
    fontSize: typography.caption,
    fontWeight: '600',
    color: '#FFFFFF',
  },
}));
