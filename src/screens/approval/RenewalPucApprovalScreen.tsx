/**
 * PUC Renewal Approval Screen
 *
 * Displays Normal (/api/renewalpuc/list) and Imported (/api/renewalpuc/import-grid)
 * PUC Renewal applications with the expandable 4-part approval card UX:
 * - Normal / Imported segmented tabs
 * - Live search, status filter chips, sorting, and progressive lazy loading (5 per batch)
 * - View Documents modal, Approve / Reject with Remark, soft Delete, and full Edit modal
 * - No Print or Export buttons
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';

import { renewalPucApprovalApi } from '@/api/renewalPucApprovalApi';
import {
  normalizeApprovalStatus,
  parseNumericValue,
} from '@/components/approval/approvalCardUtils';
import EditRenewalPucModal from '@/components/approval/EditRenewalPucModal';
import RenewalApprovalListShell, {
  RENEWAL_LAZY_BATCH_SIZE,
  RenewalStatusFilter,
  RenewalTabKey,
  showRenewalAlert,
} from '@/components/approval/RenewalApprovalListShell';
import RenewalPucApprovalCard, {
  RenewalPucCardRecord,
} from '@/components/approval/RenewalPucApprovalCard';
import { StudentDocumentItem } from '@/components/approval/StudentDocumentsModal';
import { useAuthStore } from '@/store/useAuthStore';
import {
  RawRenewalPucImportedStudent,
  RawRenewalPucStudent,
} from '@/types/renewalApproval';
import { canApproveReject } from '@/utils/roleUtils';

type SortKey = 'default' | 'name' | 'pct' | 'fees';

const SORT_OPTIONS: readonly { key: SortKey; label: string }[] = [
  { key: 'default', label: 'Sort: Default' },
  { key: 'name', label: 'Sort: Name' },
  { key: 'pct', label: 'Sort: Result % High' },
  { key: 'fees', label: 'Sort: Fees Low' },
];

function getRecordStatus(record: RenewalPucCardRecord) {
  return record.mode === 'normal'
    ? normalizeApprovalStatus(record.student.ApproveStatus)
    : normalizeApprovalStatus(record.student.Approve);
}

function getRecordSearchFields(record: RenewalPucCardRecord): string[] {
  if (record.mode === 'normal') {
    const s = record.student;
    return [
      s.ApplicantName || '',
      s.VPID || '',
      s.OtherDistrict || s.DistrictName || '',
      s.Taluk || '',
      s.CollegeName || '',
      s.Course || '',
      s.CourseStream || '',
      s.WhatsApp || '',
      s.AlternateNumber || '',
      s.Email || '',
      s.DonorName || '',
      s.Remark || '',
    ];
  }
  const s = record.student;
  return [
    s.ApplicantName || '',
    s.VPIDNumber || '',
    s.District || '',
    s.Taluk || '',
    s.CollegeName || '',
    s.CourseStudyingApplying || '',
    s.CourseStream || '',
    s.WhatsAppNumber || '',
    s.AlternateNumber || '',
    s.EmailAddress || '',
    s.LastYearDonorName || '',
    s.Remarks || '',
  ];
}

export default function RenewalPucApprovalScreen() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const userCanApprove = canApproveReject(user?.Role);

  const [activeTab, setActiveTab] = useState<RenewalTabKey>('normal');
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
    record: RenewalPucCardRecord;
    action: 'approve' | 'reject';
  } | null>(null);
  const [remark, setRemark] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<RawRenewalPucStudent | null>(null);
  const [editStudentId, setEditStudentId] = useState<number | null>(null);

  const normalQuery = useQuery({
    queryKey: renewalPucApprovalApi.queryKeys.fullList,
    queryFn: () => renewalPucApprovalApi.getFullList(),
    enabled: hydrated && isLoggedIn && userCanApprove,
  });

  const importedQuery = useQuery({
    queryKey: renewalPucApprovalApi.queryKeys.importedList,
    queryFn: () => renewalPucApprovalApi.getImportedList(),
    enabled: hydrated && isLoggedIn && userCanApprove && activeTab === 'imported',
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: [renewalPucApprovalApi.invalidatePrefix] });
    queryClient.invalidateQueries({ queryKey: ['dashboard', 'drawerNotifications'] });
  };

  const approveMutation = useMutation({
    mutationFn: ({ mode, id, remark: r }: { mode: RenewalTabKey; id: number; remark?: string }) =>
      mode === 'normal'
        ? renewalPucApprovalApi.approve(id, r)
        : renewalPucApprovalApi.approveImported(id, r),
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
    mutationFn: ({ mode, id, remark: r }: { mode: RenewalTabKey; id: number; remark?: string }) =>
      mode === 'normal'
        ? renewalPucApprovalApi.reject(id, r)
        : renewalPucApprovalApi.rejectImported(id, r),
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
    mutationFn: (id: number) => renewalPucApprovalApi.delete(id),
    onSuccess: (res) => {
      invalidateAll();
      setDeleteTarget(null);
      showRenewalAlert('Success', res?.message || 'Renewal PUC deleted successfully');
    },
    onError: (err: any) => {
      showRenewalAlert('Error', err?.message || 'Failed to delete renewal record');
    },
  });

  const records: RenewalPucCardRecord[] = useMemo(() => {
    if (activeTab === 'normal') {
      return (normalQuery.data ?? []).map((student: RawRenewalPucStudent) => ({
        mode: 'normal',
        student,
      }));
    }
    return (importedQuery.data ?? []).map((student: RawRenewalPucImportedStudent) => ({
      mode: 'imported',
      student,
    }));
  }, [activeTab, normalQuery.data, importedQuery.data]);

  const statusCounts = useMemo(() => {
    const counts: Record<RenewalStatusFilter, number> = {
      All: records.length,
      Pending: 0,
      Approved: 0,
      Rejected: 0,
    };
    for (const r of records) {
      counts[getRecordStatus(r)] += 1;
    }
    return counts;
  }, [records]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = records.filter((record) => {
      if (statusFilter !== 'All' && getRecordStatus(record) !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return getRecordSearchFields(record).some((field) => field.toLowerCase().includes(q));
    });

    if (sortKey === 'default') return filtered;

    return [...filtered].sort((a, b) => {
      if (sortKey === 'name') {
        return (a.student.ApplicantName || '').localeCompare(b.student.ApplicantName || '');
      }
      if (sortKey === 'pct') {
        const pctA =
          parseNumericValue(
            a.mode === 'normal' ? a.student.LatestResult : a.student.LatestResultSemesterResult
          ) ?? -1;
        const pctB =
          parseNumericValue(
            b.mode === 'normal' ? b.student.LatestResult : b.student.LatestResultSemesterResult
          ) ?? -1;
        return pctB - pctA;
      }
      const feesA =
        parseNumericValue(
          a.mode === 'normal' ? a.student.CollegeFees : a.student.ExpectedCollegeFees
        ) ?? Number.MAX_SAFE_INTEGER;
      const feesB =
        parseNumericValue(
          b.mode === 'normal' ? b.student.CollegeFees : b.student.ExpectedCollegeFees
        ) ?? Number.MAX_SAFE_INTEGER;
      return feesA - feesB;
    });
  }, [records, search, statusFilter, sortKey]);

  const visibleRecords = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;
  const activeQuery = activeTab === 'normal' ? normalQuery : importedQuery;

  const handleLoadMore = () => {
    if (!hasMore) return;
    setVisibleCount((prev) =>
      Math.min(prev + RENEWAL_LAZY_BATCH_SIZE, filteredAndSorted.length)
    );
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setVisibleCount(RENEWAL_LAZY_BATCH_SIZE);
    await activeQuery.refetch();
    setRefreshing(false);
  };

  const handleConfirmAction = () => {
    if (!actionModal) return;
    const { record, action } = actionModal;
    const id = record.mode === 'normal' ? record.student.Id : record.student.ImportID;
    const payload = {
      mode: record.mode,
      id,
      remark: remark.trim() || undefined,
    };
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
      title="PUC Renewal Approval"
      totalCount={records.length}
      filteredCount={filteredAndSorted.length}
      visibleItems={visibleRecords}
      hasMore={hasMore}
      remainingCount={filteredAndSorted.length - visibleCount}
      sortLabel={SORT_OPTIONS.find((o) => o.key === sortKey)?.label || 'Sort: Default'}
      onCycleSort={cycleSort}
      tabs={{
        activeTab,
        onSwitchTab: (tab) => {
          setActiveTab(tab);
          setVisibleCount(RENEWAL_LAZY_BATCH_SIZE);
        },
      }}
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
      isLoading={activeQuery.isLoading}
      isError={activeQuery.isError}
      errorMessage={(activeQuery.error as any)?.message || 'Failed to load PUC renewals'}
      loadingText="Loading PUC renewals..."
      emptyText={
        search || statusFilter !== 'All'
          ? 'No students match your filter'
          : activeTab === 'imported'
            ? 'No imported PUC renewal students found'
            : 'No PUC renewal students found'
      }
      refreshing={refreshing}
      onRefresh={handleRefresh}
      onLoadMore={handleLoadMore}
      keyExtractor={(item, idx) =>
        item.mode === 'normal'
          ? `puc-normal-${item.student.Id}-${idx}`
          : `puc-imported-${item.student.ImportID}-${idx}`
      }
      renderItem={(item) => (
        <RenewalPucApprovalCard
          record={item}
          canApprove={userCanApprove}
          isMutating={isMutating}
          onViewDocuments={(studentName, documents) =>
            setDocsPreview({ studentName, documents })
          }
          onApprove={(record) => {
            const existingRemark =
              record.mode === 'normal' ? record.student.Remark : record.student.Remarks;
            setRemark(existingRemark || '');
            setActionModal({ record, action: 'approve' });
          }}
          onReject={(record) => {
            setRemark('');
            setActionModal({ record, action: 'reject' });
          }}
          onEdit={item.mode === 'normal' ? (s) => setEditStudentId(s.Id) : undefined}
          onDelete={item.mode === 'normal' ? setDeleteTarget : undefined}
        />
      )}
      docsPreview={docsPreview}
      onCloseDocs={() => setDocsPreview(null)}
      actionModal={
        actionModal
          ? {
              studentName: actionModal.record.student.ApplicantName || 'Unknown',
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
      onConfirmDelete={() => deleteTarget && deleteMutation.mutate(deleteTarget.Id)}
      isDeleting={deleteMutation.isPending}
      extraModals={
        <EditRenewalPucModal
          visible={editStudentId !== null}
          studentId={editStudentId}
          onClose={() => setEditStudentId(null)}
          onSaved={(message) => {
            invalidateAll();
            queryClient.invalidateQueries({ queryKey: ['renewalPucEdit'] });
            setEditStudentId(null);
            showRenewalAlert('Success', message);
          }}
        />
      }
    />
  );
}
