/**
 * Payana Renewal Approval Screen
 *
 * Displays Normal (/api/payana-renewal/list) and Imported (/api/payana-renewal/import-grid)
 * Payana Renewal applications with the expandable 4-part approval card UX:
 * - Normal / Imported segmented tabs
 * - Live search, status filter chips, sorting, and progressive lazy loading (5 per batch)
 * - View Documents modal, Approve / Reject with Remark, and soft Delete
 * - No Print or Export buttons
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';

import {
  renewalPayanaApprovalApi,
} from '@/api/renewalPayanaApprovalApi';
import {
  normalizeApprovalStatus,
  parseNumericValue,
} from '@/components/approval/approvalCardUtils';
import EditRenewalPayanaModal from '@/components/approval/EditRenewalPayanaModal';
import RenewalApprovalListShell, {
  RENEWAL_LAZY_BATCH_SIZE,
  RenewalStatusFilter,
  RenewalTabKey,
  showRenewalAlert,
} from '@/components/approval/RenewalApprovalListShell';
import RenewalPayanaApprovalCard, {
  RenewalPayanaCardRecord,
} from '@/components/approval/RenewalPayanaApprovalCard';
import { StudentDocumentItem } from '@/components/approval/StudentDocumentsModal';
import { useAuthStore } from '@/store/useAuthStore';
import {
  RawRenewalPayanaImportedStudent,
  RawRenewalPayanaStudent,
} from '@/types/renewalApproval';
import { canApproveReject } from '@/utils/roleUtils';

type SortKey = 'default' | 'name' | 'pct' | 'income';

const SORT_OPTIONS: readonly { key: SortKey; label: string }[] = [
  { key: 'default', label: 'Sort: Default' },
  { key: 'name', label: 'Sort: Name' },
  { key: 'pct', label: 'Sort: Result % High' },
  { key: 'income', label: 'Sort: Income Low' },
];

function getRecordStatus(record: RenewalPayanaCardRecord) {
  return record.mode === 'normal'
    ? normalizeApprovalStatus(record.student.ApproveStatus)
    : normalizeApprovalStatus(record.student.Approve);
}

function getRecordSearchFields(record: RenewalPayanaCardRecord): string[] {
  if (record.mode === 'normal') {
    const s = record.student;
    return [
      s.StudentName || '',
      s.PayanaId || '',
      s.OtherDistrict || s.DistrictName || '',
      s.Taluk || '',
      s.CollegeName || '',
      s.CourseS || '',
      s.CourseStream || '',
      s.PrimaryNumber || '',
      s.AlternateNumber || '',
      s.EmailId || '',
      s.DonorName || '',
      s.Remark || '',
    ];
  }
  const s = record.student;
  return [
    s.StudentName || '',
    s.PayanaIDNumber || '',
    s.District || '',
    s.Taluk || '',
    s.CollegeName || '',
    s.CourseStudying || '',
    s.CourseStream || '',
    s.PrimaryWhatsAppNumber || '',
    s.AlternateNumber || '',
    s.EmailId || s.EmailAddress || '',
    s.DonorName || '',
    s.Remarks || '',
  ];
}

export default function RenewalPayanaApprovalScreen() {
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
    record: RenewalPayanaCardRecord;
    action: 'approve' | 'reject';
  } | null>(null);
  const [remark, setRemark] = useState('');
  const [editPayanaId, setEditPayanaId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RawRenewalPayanaStudent | null>(null);

  const normalQuery = useQuery({
    queryKey: renewalPayanaApprovalApi.queryKeys.fullList,
    queryFn: () => renewalPayanaApprovalApi.getFullList(),
    enabled: hydrated && isLoggedIn && userCanApprove,
  });

  const importedQuery = useQuery({
    queryKey: renewalPayanaApprovalApi.queryKeys.importedList,
    queryFn: () => renewalPayanaApprovalApi.getImportedList(),
    enabled: hydrated && isLoggedIn && userCanApprove && activeTab === 'imported',
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: [renewalPayanaApprovalApi.invalidatePrefix] });
    queryClient.invalidateQueries({ queryKey: ['dashboard', 'drawerNotifications'] });
  };

  const approveMutation = useMutation({
    mutationFn: ({ mode, id, remark: r }: { mode: RenewalTabKey; id: number; remark?: string }) =>
      mode === 'normal'
        ? renewalPayanaApprovalApi.approve(id, r)
        : renewalPayanaApprovalApi.approveImported(id, r),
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
        ? renewalPayanaApprovalApi.reject(id, r)
        : renewalPayanaApprovalApi.rejectImported(id, r),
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
    mutationFn: (id: number) => renewalPayanaApprovalApi.delete(id),
    onSuccess: (res) => {
      invalidateAll();
      setDeleteTarget(null);
      showRenewalAlert('Success', res?.message || 'Payana renewal deleted successfully');
    },
    onError: (err: any) => {
      showRenewalAlert('Error', err?.message || 'Failed to delete renewal record');
    },
  });

  const records: RenewalPayanaCardRecord[] = useMemo(() => {
    if (activeTab === 'normal') {
      return (normalQuery.data ?? []).map((student: RawRenewalPayanaStudent) => ({
        mode: 'normal',
        student,
      }));
    }
    return (importedQuery.data ?? []).map((student: RawRenewalPayanaImportedStudent) => ({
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
        return (a.student.StudentName || '').localeCompare(b.student.StudentName || '');
      }
      if (sortKey === 'pct') {
        const pctA =
          parseNumericValue(
            a.mode === 'normal'
              ? a.student.Percentage
              : a.student.SecuredPercentageAcademicYear202526
          ) ?? -1;
        const pctB =
          parseNumericValue(
            b.mode === 'normal'
              ? b.student.Percentage
              : b.student.SecuredPercentageAcademicYear202526
          ) ?? -1;
        return pctB - pctA;
      }
      const incA =
        parseNumericValue(
          a.mode === 'normal' ? a.student.FamilyIncome : a.student.FamilyAnnualIncome
        ) ?? Number.MAX_SAFE_INTEGER;
      const incB =
        parseNumericValue(
          b.mode === 'normal' ? b.student.FamilyIncome : b.student.FamilyAnnualIncome
        ) ?? Number.MAX_SAFE_INTEGER;
      return incA - incB;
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
    const id =
      record.mode === 'normal' ? record.student.PayanaRenewalId : record.student.ImportID;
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
      title="Payana Renewal Approval"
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
      searchPlaceholder="Search name, Payana ID, district, college, donor..."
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
      errorMessage={(activeQuery.error as any)?.message || 'Failed to load Payana renewals'}
      loadingText="Loading Payana renewals..."
      emptyText={
        search || statusFilter !== 'All'
          ? 'No students match your filter'
          : activeTab === 'imported'
            ? 'No imported Payana renewal students found'
            : 'No Payana renewal students found'
      }
      refreshing={refreshing}
      onRefresh={handleRefresh}
      onLoadMore={handleLoadMore}
      keyExtractor={(item, idx) =>
        item.mode === 'normal'
          ? `payana-normal-${item.student.PayanaRenewalId}-${idx}`
          : `payana-imported-${item.student.ImportID}-${idx}`
      }
      renderItem={(item) => (
        <RenewalPayanaApprovalCard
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
          onEdit={item.mode === 'normal' ? (s) => setEditPayanaId(s.PayanaRenewalId) : undefined}
          onDelete={item.mode === 'normal' ? setDeleteTarget : undefined}
        />
      )}
      docsPreview={docsPreview}
      onCloseDocs={() => setDocsPreview(null)}
      actionModal={
        actionModal
          ? {
              studentName: actionModal.record.student.StudentName || 'Unknown',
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
      deleteTargetName={deleteTarget ? deleteTarget.StudentName || 'this student' : null}
      onCloseDeleteModal={() => setDeleteTarget(null)}
      onConfirmDelete={() =>
        deleteTarget && deleteMutation.mutate(deleteTarget.PayanaRenewalId)
      }
      isDeleting={deleteMutation.isPending}
      extraModals={
        <EditRenewalPayanaModal
          visible={editPayanaId !== null}
          payanaId={editPayanaId}
          onClose={() => setEditPayanaId(null)}
          onSaved={(message) => {
            invalidateAll();
            queryClient.invalidateQueries({ queryKey: ['renewalPayanaEdit'] });
            setEditPayanaId(null);
            showRenewalAlert('Success', message);
          }}
        />
      }
    />
  );
}
