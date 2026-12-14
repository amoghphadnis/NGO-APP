/**
 * Volunteer Assignment Screen
 *
 * Shared across all 4 programs (PUC, Payana, Professional, Semi Professional):
 * 1. Select District via bottom-sheet picker
 * 2. Filter by Status (All / Pending / Assigned / Visited) and Taluka
 * 3. Assign / Reassign volunteer via bottom-sheet picker with integrated confirm CTA
 * 4. Cancel assignment via confirmation modal
 * 5. Completed house visits display a read-only "House Visit Completed" badge
 */

import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { VolunteerAssignmentApi } from '@/api/volunteerAssignmentApi';
import AppFooter from '@/components/common/AppFooter';
import EmptyState from '@/components/common/EmptyState';
import AppTopBar from '@/components/layout/AppTopBar';
import VolunteerPickerModal from '@/components/volunteer/VolunteerPickerModal';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { SelectListItemDto } from '@/types/payana';
import {
  AssignVolunteerRequest,
  CancelVolunteerAssignmentRequest,
  VOLUNTEER_ASSIGNMENT_SOURCES,
  VolunteerAssignmentProgram,
  VolunteerAssignmentStudentDto,
} from '@/types/volunteerAssignment';
import { canAssignVolunteers } from '@/utils/roleUtils';

// ── Program metadata ─────────────────────────────────────────────────────────

const PROGRAM_META: Record<
  VolunteerAssignmentProgram,
  { title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  puc: {
    title: 'PUC — Volunteer Assignment',
    subtitle: 'House Visit Volunteer Assignment',
    icon: 'school-outline',
  },
  payana: {
    title: 'Payana — Volunteer Assignment',
    subtitle: 'House Visit Volunteer Assignment',
    icon: 'bicycle-outline',
  },
  professional: {
    title: 'Professional — Volunteer Assignment',
    subtitle: 'House Visit Volunteer Assignment',
    icon: 'briefcase-outline',
  },
  semiProfessional: {
    title: 'Semi Professional — Volunteer Assignment',
    subtitle: 'House Visit Volunteer Assignment',
    icon: 'book-outline',
  },
};

type StatusFilter = 'all' | 'pending' | 'assigned' | 'visited';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

// ── Props ────────────────────────────────────────────────────────────────────

interface VolunteerAssignmentScreenProps {
  program: VolunteerAssignmentProgram;
  api: VolunteerAssignmentApi;
}

function resolveSource(
  rawSource?: string | null,
): (typeof VOLUNTEER_ASSIGNMENT_SOURCES)[number] {
  if (rawSource?.trim().toLowerCase() === 'google sheet') return 'Google Sheet';
  return 'New Student';
}

// ── Component ────────────────────────────────────────────────────────────────

export default function VolunteerAssignmentScreen({
  program,
  api,
}: VolunteerAssignmentScreenProps) {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const userCanAssign = canAssignVolunteers(user?.Role);
  const meta = PROGRAM_META[program];

  const [userSelectedDistrictId, setUserSelectedDistrictId] = useState<number | undefined>();
  const [districtSheetVisible, setDistrictSheetVisible] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [talukaFilter, setTalukaFilter] = useState<string>('ALL');

  const [pickerVisible, setPickerVisible] = useState(false);
  const [activeStudent, setActiveStudent] = useState<VolunteerAssignmentStudentDto | null>(null);
  const [pickedVolunteerId, setPickedVolunteerId] = useState<number | null>(null);

  const [cancelTarget, setCancelTarget] = useState<VolunteerAssignmentStudentDto | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Auto-hide toast feedback after 3.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // ── Queries ──────────────────────────────────────────────────────────────

  const districtsQuery = useQuery({
    queryKey: api.queryKeys.districts(),
    queryFn: () => api.getDistricts(),
    staleTime: 5 * 60 * 1000,
  });

  const districts = useMemo(() => districtsQuery.data?.data ?? [], [districtsQuery.data?.data]);

  const userDistrict = user?.District;

  const defaultDistrictId = useMemo(() => {
    if (districts.length === 0) return undefined;
    if (userDistrict) {
      const match = districts.find(
        (d: SelectListItemDto) =>
          d.Text?.trim().toLowerCase() === userDistrict.trim().toLowerCase(),
      );
      if (match) return Number(match.Value);
    }
    return Number(districts[0].Value);
  }, [districts, userDistrict]);

  const selectedDistrictId = userSelectedDistrictId ?? defaultDistrictId;

  const studentsQuery = useQuery({
    queryKey: api.queryKeys.students(selectedDistrictId ?? 0),
    queryFn: () => api.getStudents(selectedDistrictId!),
    enabled: selectedDistrictId !== undefined,
    staleTime: 30 * 1000,
  });

  const volunteersQuery = useQuery({
    queryKey: api.queryKeys.volunteers(selectedDistrictId ?? 0),
    queryFn: () => api.getVolunteers(selectedDistrictId!),
    enabled: selectedDistrictId !== undefined,
    staleTime: 30 * 1000,
  });

  // ── Mutations ────────────────────────────────────────────────────────────

  const invalidateStudents = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: api.queryKeys.students(selectedDistrictId ?? 0) });
  }, [queryClient, api, selectedDistrictId]);

  const closePicker = useCallback(() => {
    setPickerVisible(false);
    setPickedVolunteerId(null);
    setActiveStudent(null);
  }, []);

  const assignMutation = useMutation({
    mutationFn: (req: AssignVolunteerRequest) => api.assign(req),
    onSuccess: (res: { success: boolean; message: string }) => {
      closePicker();
      setToast({ type: 'success', message: res.message || 'Volunteer assigned successfully' });
      invalidateStudents();
    },
    onError: (err: any) => {
      setToast({ type: 'error', message: err?.message || 'Failed to assign volunteer' });
    },
  });

  const reassignMutation = useMutation({
    mutationFn: (req: AssignVolunteerRequest) => api.reassign(req),
    onSuccess: (res: { success: boolean; message: string }) => {
      closePicker();
      setToast({ type: 'success', message: res.message || 'Volunteer reassigned successfully' });
      invalidateStudents();
    },
    onError: (err: any) => {
      setToast({ type: 'error', message: err?.message || 'Failed to reassign volunteer' });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (req: CancelVolunteerAssignmentRequest) => api.cancel(req),
    onSuccess: (res: { success: boolean; message: string }) => {
      setCancelTarget(null);
      setToast({ type: 'success', message: res.message || 'Assignment cancelled successfully' });
      invalidateStudents();
    },
    onError: (err: any) => {
      setCancelTarget(null);
      setToast({ type: 'error', message: err?.message || 'Failed to cancel assignment' });
    },
  });

  // ── Derived data ─────────────────────────────────────────────────────────

  const students = useMemo(() => studentsQuery.data?.data ?? [], [studentsQuery.data?.data]);
  const volunteers = useMemo(() => volunteersQuery.data?.data ?? [], [volunteersQuery.data?.data]);

  const isAssigning = assignMutation.isPending || reassignMutation.isPending;
  const isMutating = isAssigning || cancelMutation.isPending;

  const selectedDistrictName = useMemo(() => {
    if (!selectedDistrictId) return 'Select District';
    return (
      districts.find((d: SelectListItemDto) => Number(d.Value) === selectedDistrictId)?.Text ??
      'Select District'
    );
  }, [districts, selectedDistrictId]);

  const counts = useMemo(() => {
    let pending = 0;
    let assigned = 0;
    let visited = 0;
    for (const s of students) {
      if (s.IsHouseVisitCompleted) visited += 1;
      else if (s.IsAssigned) assigned += 1;
      else pending += 1;
    }
    return { all: students.length, pending, assigned, visited };
  }, [students]);

  const talukas = useMemo(() => {
    const byLower = new Map<string, string>();
    for (const s of students) {
      const t = s.Taluka?.trim();
      if (!t) continue;
      const key = t.toLowerCase();
      const existing = byLower.get(key);
      // Prefer a variant with an uppercase first letter (e.g. "Dharwad" over "dharwad")
      if (!existing || (existing[0] === existing[0].toLowerCase() && t[0] !== t[0].toLowerCase())) {
        byLower.set(key, t);
      }
    }
    return Array.from(byLower.values());
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const isVisited = Boolean(s.IsHouseVisitCompleted);
      const isAssigned = Boolean(s.IsAssigned);
      if (statusFilter === 'pending' && (isAssigned || isVisited)) return false;
      if (statusFilter === 'assigned' && (!isAssigned || isVisited)) return false;
      if (statusFilter === 'visited' && !isVisited) return false;
      if (
        talukaFilter !== 'ALL' &&
        (s.Taluka?.trim() ?? '').toLowerCase() !== talukaFilter.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [students, statusFilter, talukaFilter]);

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleDistrictSelect = (districtId: number) => {
    setUserSelectedDistrictId(districtId);
    setTalukaFilter('ALL');
    setStatusFilter('all');
    setDistrictSheetVisible(false);
  };

  const handleOpenPicker = (student: VolunteerAssignmentStudentDto) => {
    setActiveStudent(student);
    setPickedVolunteerId(null);
    setPickerVisible(true);
  };

  const handlePickVolunteer = (volunteer: SelectListItemDto) => {
    setPickedVolunteerId(Number(volunteer.Value));
  };

  const handleConfirmAssignment = () => {
    if (!activeStudent || pickedVolunteerId === null) return;

    const req: AssignVolunteerRequest = {
      studentId: activeStudent.StudentID,
      volunteerId: pickedVolunteerId,
      source: resolveSource(activeStudent.Source),
    };

    if (Boolean(activeStudent.IsAssigned)) {
      reassignMutation.mutate(req);
    } else {
      assignMutation.mutate(req);
    }
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    cancelMutation.mutate({
      studentId: cancelTarget.StudentID,
      source: resolveSource(cancelTarget.Source),
    });
  };

  // ── Render helpers ───────────────────────────────────────────────────────

  const renderStatusTabs = () => {
    const tabs: { key: StatusFilter; label: string; count: number }[] = [
      { key: 'all', label: 'All', count: counts.all },
      { key: 'pending', label: 'Pending', count: counts.pending },
      { key: 'assigned', label: 'Assigned', count: counts.assigned },
      { key: 'visited', label: 'Visited', count: counts.visited },
    ];

    return (
      <View style={styles.statusTabsBar}>
        {tabs.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.statusTab, active && styles.statusTabActive]}
              onPress={() => setStatusFilter(tab.key)}
              activeOpacity={0.8}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <Text
                style={[styles.statusTabText, active && styles.statusTabTextActive]}
                numberOfLines={1}
              >
                {tab.label} ({tab.count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderTalukaChips = () => {
    if (talukas.length <= 1) return null;
    const options = ['ALL', ...talukas];

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.talukaRow}
        style={styles.talukaScroll}
      >
        {options.map((t) => {
          const active = talukaFilter === t;
          return (
            <TouchableOpacity
              key={t}
              style={[styles.talukaChip, active && styles.talukaChipActive]}
              onPress={() => setTalukaFilter(t)}
              activeOpacity={0.8}
            >
              <Text style={[styles.talukaChipText, active && styles.talukaChipTextActive]}>
                {t === 'ALL' ? 'All Talukas' : t}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  const renderStudentCard = ({ item }: { item: VolunteerAssignmentStudentDto }) => {
    const isAssigned = Boolean(item.IsAssigned);
    const isVisited = Boolean(item.IsHouseVisitCompleted);

    return (
      <View style={styles.studentCard}>
        {/* Top row: name + meta + status badge */}
        <View style={styles.cardTopRow}>
          <View style={styles.cardIdentity}>
            <Text style={styles.studentName} numberOfLines={2}>
              {item.StudentName?.trim() || 'Unknown Student'}
            </Text>
            <View style={styles.subMetaRow}>
              <View style={styles.sourceChip}>
                <Text style={styles.sourceChipText}>{item.Source?.trim() || 'New Student'}</Text>
              </View>
              {!!item.Taluka?.trim() && (
                <View style={styles.talukaInline}>
                  <Ionicons name="location-outline" size={12} color={colors.textSecondary} />
                  <Text style={styles.talukaInlineText}>{item.Taluka.trim()}</Text>
                </View>
              )}
            </View>
          </View>

          <View
            style={[
              styles.statusBadge,
              isVisited
                ? styles.statusVisited
                : isAssigned
                  ? styles.statusAssigned
                  : styles.statusPending,
            ]}
          >
            {isVisited && <Ionicons name="checkmark-circle" size={13} color="#15803D" />}
            <Text
              style={[
                styles.statusText,
                isVisited
                  ? styles.statusTextVisited
                  : isAssigned
                    ? styles.statusTextAssigned
                    : styles.statusTextPending,
              ]}
            >
              {isVisited ? 'House Visit Completed' : isAssigned ? 'Assigned' : 'Pending'}
            </Text>
          </View>
        </View>

        {/* Key decision metrics */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCell}>
            <Ionicons name="school-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.infoText} numberOfLines={1}>
              {item.CollegeName?.trim() || '—'}
            </Text>
          </View>
          <View style={styles.infoCell}>
            <Ionicons name="call-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.infoText} numberOfLines={1}>
              {item.ContactNumber?.trim() || '—'}
            </Text>
          </View>
          <View style={styles.infoCell}>
            <Ionicons name="cash-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.infoText} numberOfLines={1}>
              {item.FamilyIncome != null ? `₹${item.FamilyIncome.toLocaleString()}` : '—'}
            </Text>
          </View>
          <View style={styles.infoCell}>
            <Ionicons name="stats-chart-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.infoText} numberOfLines={1}>
              {item.SecuredPercentage != null ? `${item.SecuredPercentage}%` : '—'}
            </Text>
          </View>
        </View>

        {/* Remark */}
        {!!item.Remark?.trim() && (
          <View style={styles.remarkBox}>
            <Ionicons name="chatbubble-ellipses-outline" size={13} color={colors.textSecondary} />
            <Text style={styles.remarkText} numberOfLines={2}>
              {item.Remark.trim()}
            </Text>
          </View>
        )}

        {/* Footer — strict 3 actions + read-only completed state */}
        {isVisited ? (
          <View style={styles.visitedFooter}>
            <Text style={styles.visitedVolunteerText} numberOfLines={1}>
              {item.VolunteerName?.trim()
                ? `Visited by: ${item.VolunteerName.trim()}`
                : 'House visit completed'}
            </Text>
          </View>
        ) : (
          <View style={styles.cardFooter}>
            {isAssigned && !!item.VolunteerName?.trim() && (
              <View style={styles.assignedRow}>
                <Ionicons name="person-outline" size={14} color={colors.brandNavy} />
                <Text style={styles.assignedText} numberOfLines={1}>
                  Assigned to: <Text style={styles.assignedName}>{item.VolunteerName.trim()}</Text>
                </Text>
              </View>
            )}

            {userCanAssign &&
              (isAssigned ? (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.reassignBtn]}
                    onPress={() => handleOpenPicker(item)}
                    disabled={isMutating}
                    activeOpacity={0.8}
                    hitSlop={platform.button.smHitSlop}
                  >
                    <Ionicons name="swap-horizontal-outline" size={16} color={colors.primary} />
                    <Text style={styles.reassignBtnText}>Reassign</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, styles.cancelBtn]}
                    onPress={() => setCancelTarget(item)}
                    disabled={isMutating}
                    activeOpacity={0.8}
                    hitSlop={platform.button.smHitSlop}
                  >
                    <Ionicons name="close-circle-outline" size={16} color={colors.error} />
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.assignBtn}
                  onPress={() => handleOpenPicker(item)}
                  disabled={isMutating}
                  activeOpacity={0.85}
                >
                  <Ionicons name="person-add-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.assignBtnText}>Assign Volunteer</Text>
                </TouchableOpacity>
              ))}
          </View>
        )}
      </View>
    );
  };

  const renderEmpty = () => (
    <EmptyState
      icon="people-outline"
      title={selectedDistrictId ? 'No students found' : 'Select a district'}
      subtitle={
        selectedDistrictId
          ? statusFilter === 'all' && talukaFilter === 'ALL'
            ? 'No students pending house visit in this district.'
            : 'Try switching the status tab or taluka filter.'
          : 'Choose a district above to view students.'
      }
    />
  );

  const renderError = (message: string) => (
    <EmptyState icon="alert-circle-outline" title={message}>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={() => {
          districtsQuery.refetch();
          if (selectedDistrictId !== undefined) {
            studentsQuery.refetch();
            volunteersQuery.refetch();
          }
        }}
      >
        <Text style={styles.retryButtonText}>Retry</Text>
      </TouchableOpacity>
    </EmptyState>
  );

  // ── Main render ──────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppTopBar />

      {/* Program Header + Controls */}
      <View style={styles.controlsHeader}>
        <View style={styles.programHeaderRow}>
          <View style={styles.programIconWell}>
            <Ionicons name={meta.icon} size={18} color={colors.primary} />
          </View>
          <View style={styles.programTitleWrap}>
            <Text style={styles.programTitle} numberOfLines={1}>
              {meta.title}
            </Text>
            {selectedDistrictId !== undefined && !studentsQuery.isLoading && !studentsQuery.error && (
              <Text style={styles.programSubtitle}>
                {counts.pending} pending · {counts.assigned} assigned · {counts.visited} visited
              </Text>
            )}
          </View>
        </View>

        {/* District Picker Button */}
        {districtsQuery.isLoading ? (
          <View style={styles.districtLoading}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.districtLoadingText}>Loading districts...</Text>
          </View>
        ) : districtsQuery.error ? (
          <TouchableOpacity style={styles.districtErrorBtn} onPress={() => districtsQuery.refetch()}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
            <Text style={styles.districtErrorText}>Failed to load districts — Tap to retry</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.districtButton}
            onPress={() => setDistrictSheetVisible(true)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Select district"
          >
            <Ionicons name="location-outline" size={18} color={colors.primary} />
            <Text style={styles.districtLabel}>District:</Text>
            <Text style={styles.districtValue} numberOfLines={1}>
              {selectedDistrictName}
            </Text>
            <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        )}

        {/* Status Filter Tabs */}
        {selectedDistrictId !== undefined && renderStatusTabs()}

        {/* Taluka Chips */}
        {selectedDistrictId !== undefined && renderTalukaChips()}
      </View>

      {/* Inline Toast Feedback */}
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

      {/* Student List */}
      <View style={styles.listBody}>
        <FlatList
          data={filteredStudents}
          renderItem={renderStudentCard}
          keyExtractor={(item, index) => `${item.StudentID}-${item.Source ?? 'ns'}-${index}`}
          contentContainerStyle={[
            styles.listContent,
            filteredStudents.length === 0 && styles.listContentEmpty,
          ]}
          ListEmptyComponent={
            studentsQuery.isLoading
              ? undefined
              : studentsQuery.error
                ? renderError('Failed to load students')
                : renderEmpty()
          }
          ListHeaderComponent={
            studentsQuery.isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.loadingText}>Loading students...</Text>
              </View>
            ) : undefined
          }
          refreshControl={
            <RefreshControl
              refreshing={studentsQuery.isFetching && !studentsQuery.isLoading}
              onRefresh={() => {
                void studentsQuery.refetch();
              }}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />

        <AppFooter compact />
      </View>

      {/* District Picker Bottom Sheet */}
      <Modal
        visible={districtSheetVisible}
        animationType="slide"
        transparent
        statusBarTranslucent
        onRequestClose={() => setDistrictSheetVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setDistrictSheetVisible(false)}
        >
          <Pressable style={styles.districtSheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select District</Text>
              <TouchableOpacity
                onPress={() => setDistrictSheetVisible(false)}
                style={styles.sheetCloseBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={districts}
              keyExtractor={(item) => item.Value}
              contentContainerStyle={styles.districtListContent}
              renderItem={({ item }) => {
                const active = selectedDistrictId === Number(item.Value);
                return (
                  <TouchableOpacity
                    style={[styles.districtOption, active && styles.districtOptionActive]}
                    onPress={() => handleDistrictSelect(Number(item.Value))}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        styles.districtOptionText,
                        active && styles.districtOptionTextActive,
                      ]}
                    >
                      {item.Text}
                    </Text>
                    {active && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                  </TouchableOpacity>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>

      {/* Volunteer Picker Modal (Confirm CTA lives inside the modal) */}
      <VolunteerPickerModal
        visible={pickerVisible}
        mode={activeStudent && Boolean(activeStudent.IsAssigned) ? 'reassign' : 'assign'}
        studentName={activeStudent?.StudentName}
        studentTaluka={activeStudent?.Taluka}
        currentVolunteerName={activeStudent?.VolunteerName}
        volunteers={volunteers}
        loading={volunteersQuery.isLoading}
        submitting={isAssigning}
        selectedVolunteerId={pickedVolunteerId}
        onSelect={handlePickVolunteer}
        onConfirm={handleConfirmAssignment}
        onClose={closePicker}
      />

      {/* Cancel Assignment Confirmation Modal */}
      <Modal
        visible={cancelTarget !== null}
        animationType="fade"
        transparent
        statusBarTranslucent
        onRequestClose={() => {
          if (!cancelMutation.isPending) setCancelTarget(null);
        }}
      >
        <Pressable
          style={styles.dialogOverlay}
          onPress={() => {
            if (!cancelMutation.isPending) setCancelTarget(null);
          }}
        >
          <Pressable style={styles.dialogCard} onPress={(e) => e.stopPropagation()}>
            <View style={styles.dialogHeader}>
              <View style={styles.dialogIconWell}>
                <Ionicons name="warning-outline" size={20} color={colors.error} />
              </View>
              <Text style={styles.dialogTitle}>Cancel Assignment?</Text>
            </View>
            <Text style={styles.dialogMessage}>
              Remove{' '}
              <Text style={styles.dialogBold}>
                {cancelTarget?.VolunteerName?.trim() || 'the assigned volunteer'}
              </Text>{' '}
              from{' '}
              <Text style={styles.dialogBold}>
                {cancelTarget?.StudentName?.trim() || 'this student'}
              </Text>
              ? The student will return to Pending status.
            </Text>
            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={styles.dialogSecondaryBtn}
                onPress={() => setCancelTarget(null)}
                disabled={cancelMutation.isPending}
                activeOpacity={0.8}
              >
                <Text style={styles.dialogSecondaryText}>Keep Assigned</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dialogDangerBtn}
                onPress={handleConfirmCancel}
                disabled={cancelMutation.isPending}
                activeOpacity={0.85}
              >
                {cancelMutation.isPending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.dialogDangerText}>Yes, Cancel</Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create(
  withInterFontStyles({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    controlsHeader: {
      backgroundColor: colors.card,
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm + 4,
      paddingBottom: spacing.sm + 4,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: spacing.sm,
    },
    programHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    programIconWell: {
      width: 36,
      height: 36,
      borderRadius: radius.sm,
      backgroundColor: colors.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    programTitleWrap: {
      flex: 1,
    },
    programTitle: {
      fontSize: platform.normalize.fontSize.h3,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    programSubtitle: {
      fontSize: typography.small,
      color: colors.textSecondary,
      marginTop: 1,
    },
    districtButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      height: platform.input.height,
      gap: spacing.xs,
    },
    districtLabel: {
      fontSize: typography.caption,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    districtValue: {
      flex: 1,
      fontSize: platform.normalize.fontSize.body,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    districtLoading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      height: platform.input.height,
    },
    districtLoadingText: {
      fontSize: typography.body,
      color: colors.textSecondary,
    },
    districtErrorBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingVertical: spacing.sm,
    },
    districtErrorText: {
      fontSize: typography.caption,
      fontWeight: '600',
      color: colors.error,
    },
    statusTabsBar: {
      flexDirection: 'row',
      backgroundColor: colors.background,
      borderRadius: radius.md,
      padding: 4,
      gap: 4,
    },
    statusTab: {
      flex: 1,
      paddingVertical: 8,
      paddingHorizontal: 4,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 36,
    },
    statusTabActive: {
      backgroundColor: colors.card,
      ...platform.elevation.card,
    },
    statusTabText: {
      fontSize: typography.small,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    statusTabTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },
    talukaScroll: {
      flexGrow: 0,
    },
    talukaRow: {
      gap: spacing.xs,
      paddingVertical: 2,
    },
    talukaChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    talukaChipActive: {
      backgroundColor: colors.brandTint,
      borderColor: colors.primary,
    },
    talukaChipText: {
      fontSize: typography.small,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    talukaChipTextActive: {
      color: colors.brandNavy,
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
    listBody: {
      flex: 1,
    },
    listContent: {
      padding: spacing.md,
      paddingBottom: spacing.xl,
      gap: spacing.sm + 4,
    },
    listContentEmpty: {
      flexGrow: 1,
    },
    studentCard: {
      backgroundColor: colors.card,
      borderRadius: radius.md,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      gap: spacing.sm,
      ...platform.elevation.card,
    },
    cardTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: spacing.sm,
    },
    cardIdentity: {
      flex: 1,
      gap: 4,
    },
    studentName: {
      fontSize: platform.normalize.fontSize.body,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    subMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: spacing.xs,
    },
    sourceChip: {
      backgroundColor: colors.background,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.sm,
    },
    sourceChipText: {
      fontSize: typography.micro,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    talukaInline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    talukaInlineText: {
      fontSize: typography.small,
      color: colors.textSecondary,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: radius.sm,
    },
    statusPending: {
      backgroundColor: colors.warning + '20',
    },
    statusAssigned: {
      backgroundColor: colors.primary + '15',
    },
    statusVisited: {
      backgroundColor: colors.success + '20',
    },
    statusText: {
      fontSize: typography.micro,
      fontWeight: '700',
    },
    statusTextPending: {
      color: '#B45309',
    },
    statusTextAssigned: {
      color: colors.primary,
    },
    statusTextVisited: {
      color: '#15803D',
    },
    infoGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      rowGap: 6,
      columnGap: spacing.sm,
    },
    infoCell: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      width: '47%',
    },
    infoText: {
      flex: 1,
      fontSize: typography.caption,
      color: colors.textSecondary,
    },
    remarkBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 6,
      backgroundColor: colors.background,
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderRadius: radius.md,
    },
    remarkText: {
      flex: 1,
      fontSize: typography.small,
      color: colors.textSecondary,
    },
    visitedFooter: {
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    visitedVolunteerText: {
      fontSize: typography.caption,
      fontWeight: '600',
      color: '#15803D',
    },
    cardFooter: {
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: spacing.sm,
    },
    assignedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.brandTint,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: radius.md,
    },
    assignedText: {
      flex: 1,
      fontSize: typography.caption,
      color: colors.brandNavy,
    },
    assignedName: {
      fontWeight: '700',
    },
    actionRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    actionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: platform.button.md.minHeight,
      borderRadius: platform.button.md.borderRadius,
      borderWidth: 1,
    },
    assignBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: platform.button.md.minHeight,
      borderRadius: platform.button.md.borderRadius,
      backgroundColor: colors.primary,
    },
    assignBtnText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    reassignBtn: {
      flex: 1,
      borderColor: colors.primary,
      backgroundColor: colors.card,
    },
    reassignBtnText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: colors.primary,
    },
    cancelBtn: {
      paddingHorizontal: spacing.md,
      borderColor: colors.error + '60',
      backgroundColor: colors.card,
    },
    cancelBtnText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: colors.error,
    },
    loadingContainer: {
      paddingVertical: spacing.xl * 2,
      alignItems: 'center',
      gap: spacing.sm,
    },
    loadingText: {
      fontSize: typography.body,
      color: colors.textSecondary,
    },
    retryButton: {
      minHeight: platform.button.md.minHeight,
      paddingHorizontal: spacing.lg,
      backgroundColor: colors.primary,
      borderRadius: platform.button.md.borderRadius,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: spacing.xs,
    },
    retryButtonText: {
      color: '#FFFFFF',
      fontSize: typography.body,
      fontWeight: '700',
    },
    // ── District Bottom Sheet ──────────────────────────────────────────────
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    districtSheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: radius.lg,
      borderTopRightRadius: radius.lg,
      maxHeight: '65%',
      overflow: 'hidden',
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    sheetTitle: {
      fontSize: platform.normalize.fontSize.h3,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    sheetCloseBtn: {
      width: 36,
      height: 36,
      borderRadius: radius.full,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    districtListContent: {
      padding: spacing.md,
      gap: spacing.xs,
    },
    districtOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 14,
      borderRadius: radius.md,
      minHeight: 48,
    },
    districtOptionActive: {
      backgroundColor: colors.primary + '12',
    },
    districtOptionText: {
      fontSize: platform.normalize.fontSize.body,
      fontWeight: '500',
      color: colors.textPrimary,
    },
    districtOptionTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },
    // ── Cancel Confirmation Dialog ─────────────────────────────────────────
    dialogOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.lg,
    },
    dialogCard: {
      width: '100%',
      maxWidth: 380,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: spacing.md + 4,
      gap: spacing.md,
    },
    dialogHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    dialogIconWell: {
      width: 36,
      height: 36,
      borderRadius: radius.lg,
      backgroundColor: colors.error + '18',
      alignItems: 'center',
      justifyContent: 'center',
    },
    dialogTitle: {
      fontSize: typography.h3,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    dialogMessage: {
      fontSize: typography.body,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    dialogBold: {
      fontWeight: '700',
      color: colors.textPrimary,
    },
    dialogActions: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    dialogSecondaryBtn: {
      flex: 1,
      minHeight: platform.button.md.minHeight,
      borderRadius: platform.button.md.borderRadius,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dialogSecondaryText: {
      fontSize: typography.body,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    dialogDangerBtn: {
      flex: 1,
      minHeight: platform.button.md.minHeight,
      borderRadius: platform.button.md.borderRadius,
      backgroundColor: colors.error,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dialogDangerText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  }),
);
