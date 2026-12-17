/**
 * PUC Approval List Screen
 *
 * Displays the PUC student approval grid using /api/student-approval-grid/*.
 * Supports:
 * - Live search, status filters, sorting, and pagination
 * - Expandable 4-part student cards (Header, Summary, Details Accordion, Actions)
 * - View Documents modal (Image, Video, PDF, House Visit Link previews)
 * - Approve / Reject with Remark, Delete confirmation, and Edit detail fetch
 */

import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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

import { pucApprovalApi } from '@/api/approval/pucApprovalApi';
import EditPucStudentModal from '@/components/approval/EditPucStudentModal';
import PucApprovalCard from '@/components/approval/PucApprovalCard';
import StudentDocumentsModal, {
  buildPucImportedDocuments,
  buildStudentDocuments,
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
import { PucApprovalStudent, PucImportedStudent } from '@/types/pucApproval';
import { safeGoBack } from '@/utils/navigateToDashboard';
import { canApproveReject } from '@/utils/roleUtils';

type PucTab = 'normal' | 'imported';
type StatusFilter = 'All' | 'Pending' | 'Approved' | 'Rejected';
type SortKey = 'sl' | 'name' | 'pct' | 'income';

const STATUS_FILTERS: readonly StatusFilter[] = ['All', 'Pending', 'Approved', 'Rejected'];
const SORT_OPTIONS: readonly { key: SortKey; label: string }[] = [
  { key: 'sl', label: 'Sort: Default' },
  { key: 'name', label: 'Sort: Name' },
  { key: 'pct', label: 'Sort: % High' },
  { key: 'income', label: 'Sort: Income Low' },
];
const LAZY_BATCH_SIZE = 5;

function getNormalizedStatus(status: string | null | undefined): 'Pending' | 'Approved' | 'Rejected' {
  const lower = (status || '').trim().toLowerCase();
  if (lower === 'approved') return 'Approved';
  if (lower === 'rejected') return 'Rejected';
  return 'Pending';
}

export default function PucApprovalListScreen() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isBranchExecutive = user?.Role === 'Branch Executives';
  const userCanApprove = canApproveReject(user?.Role);
  const drawer = useDashboardDrawer({ fetchNotifications: userCanApprove });
  const backFallback = isBranchExecutive ? '/dashboard' : '/pdashboard';

  const [activeTab, setActiveTab] = useState<PucTab>('normal');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortKey, setSortKey] = useState<SortKey>('sl');
  const [visibleCount, setVisibleCount] = useState<number>(LAZY_BATCH_SIZE);
  const [refreshing, setRefreshing] = useState(false);

  const [docsStudent, setDocsStudent] = useState<PucApprovalStudent | PucImportedStudent | null>(null);
  const [actionModal, setActionModal] = useState<{
    mode: PucTab;
    student: PucApprovalStudent | PucImportedStudent;
    action: 'approve' | 'reject';
  } | null>(null);
  const [remark, setRemark] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<PucApprovalStudent | null>(null);
  const [editStudentId, setEditStudentId] = useState<number | null>(null);

  const listQueryParams = isBranchExecutive
    ? { role: user?.Role, userId: user?.UserID }
    : undefined;

  const normalQuery = useQuery({
    queryKey: pucApprovalApi.queryKeys.list(listQueryParams),
    queryFn: () => pucApprovalApi.getList(listQueryParams),
    enabled: userCanApprove,
  });

  const importedQuery = useQuery({
    queryKey: pucApprovalApi.queryKeys.importGrid(),
    queryFn: () => pucApprovalApi.getImportGrid(),
    enabled: userCanApprove && activeTab === 'imported',
  });

  const approveMutation = useMutation({
    mutationFn: ({ mode, id, remark: r }: { mode: PucTab; id: number; remark?: string }) =>
      mode === 'normal'
        ? pucApprovalApi.approve(id, r)
        : pucApprovalApi.approveImported(id, r),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['pucApproval'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setActionModal(null);
      setRemark('');
      Alert.alert('Success', res?.Message || 'Student Approved Successfully');
    },
    onError: (err: any) => {
      Alert.alert('Error', err?.message || 'Failed to approve student');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ mode, id, remark: r }: { mode: PucTab; id: number; remark?: string }) =>
      mode === 'normal'
        ? pucApprovalApi.reject(id, r)
        : pucApprovalApi.rejectImported(id, r),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['pucApproval'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setActionModal(null);
      setRemark('');
      Alert.alert('Success', res?.Message || 'Student Rejected Successfully');
    },
    onError: (err: any) => {
      Alert.alert('Error', err?.message || 'Failed to reject student');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => pucApprovalApi.delete(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['pucApproval'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteTarget(null);
      Alert.alert('Success', res?.Message || 'Student Deleted Successfully');
    },
    onError: (err: any) => {
      Alert.alert('Error', err?.message || 'Failed to delete student');
    },
  });

  const rawStudents = useMemo(
    () => (activeTab === 'normal' ? normalQuery.data ?? [] : importedQuery.data ?? []),
    [activeTab, normalQuery.data, importedQuery.data]
  );
  const activeQuery = activeTab === 'normal' ? normalQuery : importedQuery;

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      All: rawStudents.length,
      Pending: 0,
      Approved: 0,
      Rejected: 0,
    };
    for (const s of rawStudents) {
      counts[getNormalizedStatus(s.ApprovalStatus)] += 1;
    }
    return counts;
  }, [rawStudents]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = rawStudents.filter((s) => {
      if (statusFilter !== 'All' && getNormalizedStatus(s.ApprovalStatus) !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (s.StudentName || '').toLowerCase().includes(q) ||
        (s.District || '').toLowerCase().includes(q) ||
        (s.CollegeName || '').toLowerCase().includes(q) ||
        (s.CourseName || '').toLowerCase().includes(q) ||
        (s.ContactNumber || '').toLowerCase().includes(q) ||
        (s.Email || '').toLowerCase().includes(q) ||
        (s.Remark || '').toLowerCase().includes(q)
      );
    });

    if (sortKey === 'sl') return filtered;

    return [...filtered].sort((a, b) => {
      if (sortKey === 'name') {
        return (a.StudentName || '').localeCompare(b.StudentName || '');
      }
      if (sortKey === 'pct') {
        return (b.SecuredPercentage ?? -1) - (a.SecuredPercentage ?? -1);
      }
      const incA = a.FamilyIncome ?? Number.MAX_SAFE_INTEGER;
      const incB = b.FamilyIncome ?? Number.MAX_SAFE_INTEGER;
      return incA - incB;
    });
  }, [rawStudents, search, statusFilter, sortKey]);

  const visibleStudents = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;

  const handleLoadMore = () => {
    if (!hasMore) return;
    setVisibleCount((prev) => Math.min(prev + LAZY_BATCH_SIZE, filteredAndSorted.length));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setVisibleCount(LAZY_BATCH_SIZE);
    await activeQuery.refetch();
    setRefreshing(false);
  };

  const handleSwitchTab = (tab: PucTab) => {
    setActiveTab(tab);
    setVisibleCount(LAZY_BATCH_SIZE);
  };

  const openApprove = (student: PucApprovalStudent | PucImportedStudent) => {
    setRemark(student.Remark || '');
    setActionModal({ mode: activeTab, student, action: 'approve' });
  };

  const openReject = (student: PucApprovalStudent | PucImportedStudent) => {
    setRemark('');
    setActionModal({ mode: activeTab, student, action: 'reject' });
  };

  const handleConfirmAction = () => {
    if (!actionModal) return;
    const { mode, student, action } = actionModal;
    const id =
      mode === 'imported'
        ? (student as PucImportedStudent).ImportID || student.StudentID
        : student.StudentID;
    if (action === 'approve') {
      approveMutation.mutate({
        mode,
        id,
        remark: remark.trim() || undefined,
      });
    } else {
      rejectMutation.mutate({
        mode,
        id,
        remark: remark.trim() || undefined,
      });
    }
  };

  const handleEditPress = (student: PucApprovalStudent) => {
    setEditStudentId(student.StudentID);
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
            <Text style={styles.headerTitle}>PUC Approval</Text>
            <Text style={styles.headerSubtitle}>
              {filteredAndSorted.length === rawStudents.length
                ? `${rawStudents.length} student${rawStudents.length === 1 ? '' : 's'}`
                : `${filteredAndSorted.length} of ${rawStudents.length} students`}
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

        {/* Normal / Imported Segmented Tabs */}
        <View style={styles.segmentedTabs}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'normal' && styles.segmentBtnActive]}
            onPress={() => handleSwitchTab('normal')}
            activeOpacity={0.75}
          >
            <Text
              style={[
                styles.segmentBtnText,
                activeTab === 'normal' && styles.segmentBtnTextActive,
              ]}
            >
              Normal Students
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'imported' && styles.segmentBtnActive]}
            onPress={() => handleSwitchTab('imported')}
            activeOpacity={0.75}
          >
            <Text
              style={[
                styles.segmentBtnText,
                activeTab === 'imported' && styles.segmentBtnTextActive,
              ]}
            >
              Imported Students
            </Text>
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
            placeholder="Search name, district, college, phone..."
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

      {/* Main List Body */}
      {activeQuery.isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading students...</Text>
        </View>
      ) : activeQuery.isError ? (
        <View style={styles.centerState}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={styles.errorText}>
            {(activeQuery.error as any)?.message || 'Failed to load approval list'}
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={handleRefresh}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={visibleStudents}
          keyExtractor={(item, idx) =>
            activeTab === 'imported'
              ? `puc-imported-${(item as PucImportedStudent).ImportID}-${idx}`
              : `puc-normal-${item.StudentID}-${idx}`
          }
          renderItem={({ item }) => (
            <PucApprovalCard
              student={item}
              mode={activeTab}
              canApprove={userCanApprove}
              isMutating={isMutating}
              showEditDelete={activeTab === 'normal'}
              onViewDocuments={setDocsStudent}
              onApprove={openApprove}
              onReject={openReject}
              onEdit={activeTab === 'normal' ? handleEditPress : undefined}
              onDelete={activeTab === 'normal' ? setDeleteTarget : undefined}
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
              icon="document-text-outline"
              title={
                search || statusFilter !== 'All'
                  ? 'No students match your filter'
                  : activeTab === 'imported'
                    ? 'No imported PUC students found'
                    : 'No students found'
              }
            />
          }
        />
      )}

      {/* Documents List & Viewer Modal */}
      <StudentDocumentsModal
        visible={!!docsStudent}
        studentName={docsStudent?.StudentName}
        documents={
          docsStudent
            ? activeTab === 'imported'
              ? buildPucImportedDocuments(docsStudent as PucImportedStudent)
              : buildStudentDocuments(docsStudent)
            : undefined
        }
        onClose={() => setDocsStudent(null)}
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
              {actionModal?.action === 'approve' ? 'Approve Student' : 'Reject Student'}
            </Text>
            <Text style={styles.modalStudentName}>{actionModal?.student.StudentName}</Text>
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
                onPress={handleConfirmAction}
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
            <Text style={styles.modalTitle}>Delete Student</Text>
            <Text style={styles.modalStudentName}>
              Are you sure you want to delete {deleteTarget?.StudentName}? This action cannot be undone.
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
                onPress={() => deleteTarget && deleteMutation.mutate(deleteTarget.StudentID)}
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

      {/* Full Edit PUC Student Modal */}
      <EditPucStudentModal
        visible={editStudentId !== null}
        studentId={editStudentId}
        onClose={() => setEditStudentId(null)}
        onSaved={(message) => {
          queryClient.invalidateQueries({ queryKey: ['pucApproval'] });
          queryClient.invalidateQueries({ queryKey: ['pucVpEdit'] });
          setEditStudentId(null);
          Alert.alert('Success', message);
        }}
      />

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
}));
