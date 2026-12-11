/**
 * Professional Renewal Approval Screen
 *
 * Displays Professional Renewal applications (/api/professional-renewal1/list)
 * with the expandable 4-part approval card UX:
 * - Live search, status filter chips, sorting, and progressive lazy loading (5 per batch)
 * - View Documents modal, Approve / Reject with Remark, soft Delete, and full Edit modal
 * - No Print or Export buttons
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';

import { renewalProfessionalApprovalApi } from '@/api/renewalProfessionalApprovalApi';
import {
  normalizeApprovalStatus,
  parseNumericValue,
} from '@/components/approval/approvalCardUtils';
import EditRenewalProfessionalModal from '@/components/approval/EditRenewalProfessionalModal';
import RenewalApprovalListShell, {
  RENEWAL_LAZY_BATCH_SIZE,
  RenewalStatusFilter,
  showRenewalAlert,
} from '@/components/approval/RenewalApprovalListShell';
import RenewalProfessionalApprovalCard from '@/components/approval/RenewalProfessionalApprovalCard';
import { StudentDocumentItem } from '@/components/approval/StudentDocumentsModal';
import { useAuthStore } from '@/store/useAuthStore';
import { RawRenewalProfessionalStudent } from '@/types/renewalApproval';
import { canApproveReject } from '@/utils/roleUtils';

type SortKey = 'default' | 'name' | 'pct' | 'scholarship';

const SORT_OPTIONS: readonly { key: SortKey; label: string }[] = [
  { key: 'default', label: 'Sort: Default' },
  { key: 'name', label: 'Sort: Name' },
  { key: 'pct', label: 'Sort: Result % High' },
  { key: 'scholarship', label: 'Sort: Scholarship High' },
];

export default function RenewalProfessionalApprovalScreen() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const userCanApprove = canApproveReject(user?.Role);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RenewalStatusFilter>('All');
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const [visibleCount, setVisibleCount] = useState<number>(RENEWAL_LAZY_BATCH_SIZE);
  const [refreshing, setRefreshing] = useState(false);

  const [docsPreview, setDocsPreview] = useState<{
    studentName: string;
    documents: StudentDocumentItem[];
  } | null>(null);
  const [actionModal, setActionModal] = useState<{
    student: RawRenewalProfessionalStudent;
    action: 'approve' | 'reject';
  } | null>(null);
  const [remark, setRemark] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<RawRenewalProfessionalStudent | null>(null);
  const [editPrId, setEditPrId] = useState<number | null>(null);

  const listQuery = useQuery({
    queryKey: renewalProfessionalApprovalApi.queryKeys.fullList,
    queryFn: () => renewalProfessionalApprovalApi.getFullList(),
    enabled: hydrated && isLoggedIn && userCanApprove,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: [renewalProfessionalApprovalApi.invalidatePrefix] });
    queryClient.invalidateQueries({ queryKey: ['dashboard', 'drawerNotifications'] });
  };

  const approveMutation = useMutation({
    mutationFn: ({ id, remark: r }: { id: number; remark?: string }) =>
      renewalProfessionalApprovalApi.approve(id, r),
    onSuccess: (res) => {
      invalidateAll();
      setActionModal(null);
      setRemark('');
      showRenewalAlert('Success', res?.message || 'Student approved successfully');
    },
    onError: (err: any) => {
      showRenewalAlert('Error', err?.message || 'Failed to approve student');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, remark: r }: { id: number; remark?: string }) =>
      renewalProfessionalApprovalApi.reject(id, r),
    onSuccess: (res) => {
      invalidateAll();
      setActionModal(null);
      setRemark('');
      showRenewalAlert('Success', res?.message || 'Student rejected successfully');
    },
    onError: (err: any) => {
      showRenewalAlert('Error', err?.message || 'Failed to reject student');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => renewalProfessionalApprovalApi.delete(id),
    onSuccess: (res) => {
      invalidateAll();
      setDeleteTarget(null);
      showRenewalAlert('Success', res?.message || 'Professional Renewal deleted successfully');
    },
    onError: (err: any) => {
      showRenewalAlert('Error', err?.message || 'Failed to delete renewal record');
    },
  });

  const rawStudents = useMemo(() => listQuery.data ?? [], [listQuery.data]);

  const statusCounts = useMemo(() => {
    const counts: Record<RenewalStatusFilter, number> = {
      All: rawStudents.length,
      Pending: 0,
      Approved: 0,
      Rejected: 0,
    };
    for (const s of rawStudents) {
      counts[normalizeApprovalStatus(s.ApproveStatus)] += 1;
    }
    return counts;
  }, [rawStudents]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = rawStudents.filter((s) => {
      if (statusFilter !== 'All' && normalizeApprovalStatus(s.ApproveStatus) !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const fields = [
        s.ApplicantName || '',
        s.VPIDNumber || '',
        s.OtherDistrict || s.District || '',
        s.Taluk || '',
        s.CollegeName || '',
        s.CourseStudyingApplying || '',
        s.CourseStream || '',
        s.WhatsAppNumber || '',
        s.AlternateNumber || '',
        s.EmailID || '',
        s.DonorName || '',
        s.Remarks || '',
      ];
      return fields.some((f) => f.toLowerCase().includes(q));
    });

    if (sortKey === 'default') return filtered;

    return [...filtered].sort((a, b) => {
      if (sortKey === 'name') {
        return (a.ApplicantName || '').localeCompare(b.ApplicantName || '');
      }
      if (sortKey === 'pct') {
        const pctA = parseNumericValue(a.LatestResultPercentage) ?? -1;
        const pctB = parseNumericValue(b.LatestResultPercentage) ?? -1;
        return pctB - pctA;
      }
      const schA = parseNumericValue(a.TotalScholarshipAmount) ?? -1;
      const schB = parseNumericValue(b.TotalScholarshipAmount) ?? -1;
      return schB - schA;
    });
  }, [rawStudents, search, statusFilter, sortKey]);

  const visibleStudents = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;

  const handleLoadMore = () => {
    if (!hasMore) return;
    setVisibleCount((prev) =>
      Math.min(prev + RENEWAL_LAZY_BATCH_SIZE, filteredAndSorted.length)
    );
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setVisibleCount(RENEWAL_LAZY_BATCH_SIZE);
    await listQuery.refetch();
    setRefreshing(false);
  };

  const handleConfirmAction = () => {
    if (!actionModal) return;
    const { student, action } = actionModal;
    const payload = { id: student.PRId, remark: remark.trim() || undefined };
    if (action === 'approve') {
      approveMutation.mutate(payload);
    } else {
      rejectMutation.mutate(payload);
    }
  };

  const cycleSort = () => {
    const idx = SORT_OPTIONS.findIndex((o) => o.key === sortKey);
    const next = SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length];
    setSortKey(next.key);
    setVisibleCount(RENEWAL_LAZY_BATCH_SIZE);
  };

  const isMutating =
    approveMutation.isPending || rejectMutation.isPending || deleteMutation.isPending;

  return (
    <RenewalApprovalListShell
      title="Prof. Renewal Approval"
      totalCount={rawStudents.length}
      filteredCount={filteredAndSorted.length}
      visibleItems={visibleStudents}
      hasMore={hasMore}
      remainingCount={filteredAndSorted.length - visibleCount}
      sortLabel={SORT_OPTIONS.find((o) => o.key === sortKey)?.label || 'Sort: Default'}
      onCycleSort={cycleSort}
      search={search}
      searchPlaceholder="Search name, VPID, district, college, donor..."
      onSearchChange={(text) => {
        setSearch(text);
        setVisibleCount(RENEWAL_LAZY_BATCH_SIZE);
      }}
      statusFilter={statusFilter}
      statusCounts={statusCounts}
      onStatusFilterChange={(st) => {
        setStatusFilter(st);
        setVisibleCount(RENEWAL_LAZY_BATCH_SIZE);
      }}
      isLoading={listQuery.isLoading}
      isError={listQuery.isError}
      errorMessage={(listQuery.error as any)?.message || 'Failed to load professional renewals'}
      loadingText="Loading professional renewals..."
      emptyText={
        search || statusFilter !== 'All'
          ? 'No students match your filter'
          : 'No professional renewal students found'
      }
      refreshing={refreshing}
      onRefresh={handleRefresh}
      onLoadMore={handleLoadMore}
      keyExtractor={(item, idx) => `prof-renewal-${item.PRId}-${idx}`}
      renderItem={(item) => (
        <RenewalProfessionalApprovalCard
          student={item}
          canApprove={userCanApprove}
          isMutating={isMutating}
          onViewDocuments={(studentName, documents) =>
            setDocsPreview({ studentName, documents })
          }
          onApprove={(student) => {
            setRemark(student.Remarks || '');
            setActionModal({ student, action: 'approve' });
          }}
          onReject={(student) => {
            setRemark('');
            setActionModal({ student, action: 'reject' });
          }}
          onEdit={(s) => setEditPrId(s.PRId)}
          onDelete={setDeleteTarget}
        />
      )}
      docsPreview={docsPreview}
      onCloseDocs={() => setDocsPreview(null)}
      actionModal={
        actionModal
          ? {
              studentName: actionModal.student.ApplicantName || 'Unknown',
              action: actionModal.action,
            }
          : null
      }
      remark={remark}
      onRemarkChange={setRemark}
      onCloseActionModal={() => {
        setActionModal(null);
        setRemark('');
      }}
      onConfirmAction={handleConfirmAction}
      isMutating={approveMutation.isPending || rejectMutation.isPending}
      deleteTargetName={deleteTarget ? deleteTarget.ApplicantName || 'this student' : null}
      onCloseDeleteModal={() => setDeleteTarget(null)}
      onConfirmDelete={() => deleteTarget && deleteMutation.mutate(deleteTarget.PRId)}
      isDeleting={deleteMutation.isPending}
      extraModals={
        <EditRenewalProfessionalModal
          visible={editPrId !== null}
          prId={editPrId}
          onClose={() => setEditPrId(null)}
          onSaved={(message) => {
            invalidateAll();
            queryClient.invalidateQueries({ queryKey: ['renewalProfessionalEdit'] });
            setEditPrId(null);
            showRenewalAlert('Success', message);
          }}
        />
      }
    />
  );
}
