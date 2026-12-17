/**
 * Branch Executive District Mapping Screen
 *
 * Web parity: "Assign Districts to Branch Executives" / "Branch Executive District Assignment"
 * Flow:
 * 1. Select Branch Executive via bottom-sheet picker (auto-selects current/first executive)
 * 2. Multi-select Districts with clear visual highlight, summary chips, and Select All / Clear
 * 3. Tap sticky "Assign Districts" CTA to save mapping
 */

import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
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
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { branchExecutiveMappingApi, MappingDropdownItem } from '@/api/admin/branchExecutiveMappingApi';
import { volunteerDistrictMappingApi } from '@/api/admin/volunteerDistrictMappingApi';
import AppFooter from '@/components/common/AppFooter';
import EmptyState from '@/components/common/EmptyState';
import AppTopBar from '@/components/layout/AppTopBar';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { safeGoBack } from '@/utils/navigateToDashboard';
import { canAssignVolunteers } from '@/utils/roleUtils';

type MappingMode = 'executive' | 'volunteer';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

export default function DistrictMappingScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const [mappingMode, setMappingMode] = useState<MappingMode>('executive');
  const [userSelectedUserId, setUserSelectedUserId] = useState<number | null>(null);
  const [execSheetVisible, setExecSheetVisible] = useState(false);
  const [selectedDistricts, setSelectedDistricts] = useState<number[]>([]);
  const [dirty, setDirty] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const userCanAccess = canAssignVolunteers(user?.Role);
  const fallbackDashboard = user?.Role?.toLowerCase().includes('branch')
    ? '/dashboard'
    : '/pdashboard';

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // ── Queries ──────────────────────────────────────────────────────────────

  const isVolunteerMode = mappingMode === 'volunteer';
  const roleTitle = isVolunteerMode ? 'Volunteer' : 'Branch Executive';
  const rolePlural = isVolunteerMode ? 'Volunteers' : 'Branch Executives';

  const formQuery = useQuery({
    queryKey: isVolunteerMode
      ? volunteerDistrictMappingApi.queryKeys.setup
      : branchExecutiveMappingApi.queryKeys.form,
    queryFn: () =>
      isVolunteerMode
        ? volunteerDistrictMappingApi.getSetup()
        : branchExecutiveMappingApi.getForm(),
    enabled: userCanAccess,
  });

  const executives = useMemo(
    () => formQuery.data?.Executives ?? [],
    [formQuery.data?.Executives],
  );
  const districts = useMemo(
    () => formQuery.data?.Districts ?? [],
    [formQuery.data?.Districts],
  );

  const userName = user?.UserName;

  const defaultUserId = useMemo(() => {
    if (executives.length === 0) return null;
    if (userName) {
      const match = executives.find(
        (e) => e.Text?.trim().toLowerCase() === userName.trim().toLowerCase(),
      );
      if (match) {
        const parsed = parseInt(match.Value, 10);
        if (!Number.isNaN(parsed)) return parsed;
      }
    }
    const first = parseInt(executives[0].Value, 10);
    return Number.isNaN(first) ? null : first;
  }, [executives, userName]);

  const selectedUserId = userSelectedUserId ?? defaultUserId;

  const selectedExecutive = useMemo(
    () =>
      executives.find((e) => parseInt(e.Value, 10) === selectedUserId) ?? null,
    [executives, selectedUserId],
  );

  const assignedQuery = useQuery({
    queryKey: isVolunteerMode
      ? volunteerDistrictMappingApi.queryKeys.assigned(selectedUserId ?? 0)
      : branchExecutiveMappingApi.queryKeys.assigned(selectedUserId ?? 0),
    queryFn: async () => {
      if (isVolunteerMode) {
        const res = await volunteerDistrictMappingApi.getAssigned(selectedUserId!);
        return res.districtIds;
      }
      return branchExecutiveMappingApi.getAssigned(selectedUserId!);
    },
    enabled: userCanAccess && selectedUserId !== null,
  });

  // Effective selection: user's edits once they start toggling (dirty),
  // otherwise the server-fetched assigned districts.
  const effectiveDistricts = useMemo(
    () => (dirty ? selectedDistricts : assignedQuery.data ?? []),
    [dirty, selectedDistricts, assignedQuery.data],
  );

  const effectiveSet = useMemo(() => new Set(effectiveDistricts), [effectiveDistricts]);

  const selectedDistrictItems = useMemo(
    () => districts.filter((d) => effectiveSet.has(parseInt(d.Value, 10))),
    [districts, effectiveSet],
  );

  const hasUnsavedChanges = useMemo(() => {
    if (!dirty || assignedQuery.data === undefined) return false;
    const server = assignedQuery.data;
    if (effectiveDistricts.length !== server.length) return true;
    const serverSet = new Set(server);
    return effectiveDistricts.some((id) => !serverSet.has(id));
  }, [dirty, effectiveDistricts, assignedQuery.data]);

  // ── Mutation ─────────────────────────────────────────────────────────────

  const assignMutation = useMutation({
    mutationFn: (vars: { userId: number; districtIds: number[] }) =>
      isVolunteerMode
        ? volunteerDistrictMappingApi.assign(vars.userId, vars.districtIds)
        : branchExecutiveMappingApi.assign(vars.userId, vars.districtIds),
    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: isVolunteerMode ? ['volunteerDistrictMapping'] : ['branchExecutiveMapping'],
      });
      setDirty(false);
      setToast({
        type: 'success',
        message: res?.message || 'Districts assigned successfully.',
      });
    },
    onError: (err: any) => {
      setToast({
        type: 'error',
        message: err?.message || 'Failed to assign districts.',
      });
    },
  });

  // ── Handlers ─────────────────────────────────────────────────────────────

  const toggleDistrict = (id: number) => {
    const next = effectiveSet.has(id)
      ? effectiveDistricts.filter((d) => d !== id)
      : [...effectiveDistricts, id];
    setSelectedDistricts(next);
    setDirty(true);
  };

  const handleSelectAll = () => {
    const allIds = districts
      .map((d) => parseInt(d.Value, 10))
      .filter((id) => !Number.isNaN(id));
    setSelectedDistricts(allIds);
    setDirty(true);
  };

  const handleClearAll = () => {
    setSelectedDistricts([]);
    setDirty(true);
  };

  const handleSelectExecutive = (item: MappingDropdownItem) => {
    const id = parseInt(item.Value, 10);
    if (Number.isNaN(id)) return;
    setUserSelectedUserId(id);
    setSelectedDistricts([]);
    setDirty(false);
    setExecSheetVisible(false);
  };

  const handleSwitchMode = (mode: MappingMode) => {
    if (mode === mappingMode) return;
    setMappingMode(mode);
    setUserSelectedUserId(null);
    setSelectedDistricts([]);
    setDirty(false);
    setToast(null);
  };

  const handleSave = () => {
    if (selectedUserId === null) {
      setToast({ type: 'error', message: `Select a ${roleTitle} first.` });
      return;
    }
    if (!isVolunteerMode && effectiveDistricts.length === 0) {
      setToast({ type: 'error', message: 'Select at least one district.' });
      return;
    }
    assignMutation.mutate({
      userId: selectedUserId,
      districtIds: effectiveDistricts,
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      formQuery.refetch(),
      selectedUserId !== null ? assignedQuery.refetch() : Promise.resolve(),
    ]);
    setRefreshing(false);
  };

  const canSubmit =
    selectedUserId !== null &&
    (isVolunteerMode || effectiveDistricts.length > 0) &&
    !assignedQuery.isLoading &&
    !assignMutation.isPending;

  // ── Guard & Loading States ───────────────────────────────────────────────

  if (!userCanAccess) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar onBackPress={() => safeGoBack(fallbackDashboard)} />
        <EmptyState
          icon="lock-closed-outline"
          title="Access Restricted"
          subtitle="You do not have access to district mapping."
        />
        <AppFooter compact />
      </SafeAreaView>
    );
  }

  if (formQuery.isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar onBackPress={() => safeGoBack(fallbackDashboard)} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading executives and districts...</Text>
        </View>
        <AppFooter compact />
      </SafeAreaView>
    );
  }

  if (formQuery.isError) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar onBackPress={() => safeGoBack(fallbackDashboard)} />
        <EmptyState
          icon="alert-circle-outline"
          title="Failed to load mapping data"
          subtitle={formQuery.error?.message || 'Please check your connection and try again.'}
        >
          <TouchableOpacity style={styles.retryBtn} onPress={handleRefresh} activeOpacity={0.8}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </EmptyState>
        <AppFooter compact />
      </SafeAreaView>
    );
  }

  // ── Main Render ──────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppTopBar onBackPress={() => safeGoBack(fallbackDashboard)} />

      {/* Page Title Header */}
      <View style={styles.titleStrip}>
        <View style={styles.titleIconWell}>
          <Ionicons name="map-outline" size={20} color={colors.primary} />
        </View>
        <View style={styles.titleTextWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {roleTitle} District Assignment
          </Text>
          <Text style={styles.headerSubtitle}>
            Select a {roleTitle} and assign their districts
          </Text>
        </View>
      </View>

      {/* Mode Switcher: Branch Executives / Volunteers */}
      <View style={styles.modeBar}>
        <TouchableOpacity
          style={[styles.modeTab, !isVolunteerMode && styles.modeTabActive]}
          onPress={() => handleSwitchMode('executive')}
          activeOpacity={0.8}
        >
          <Text style={[styles.modeTabText, !isVolunteerMode && styles.modeTabTextActive]}>
            Branch Executives
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeTab, isVolunteerMode && styles.modeTabActive]}
          onPress={() => handleSwitchMode('volunteer')}
          activeOpacity={0.8}
        >
          <Text style={[styles.modeTabText, isVolunteerMode && styles.modeTabTextActive]}>
            Volunteers
          </Text>
        </TouchableOpacity>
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

      {/* Scrollable Body */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Step 1: Select Branch Executive */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionLabel}>
              Select {roleTitle} <Text style={styles.requiredMark}>*</Text>
            </Text>
          </View>

          <TouchableOpacity
            style={styles.execSelectorBtn}
            onPress={() => setExecSheetVisible(true)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`Select ${roleTitle}`}
          >
            {selectedExecutive ? (
              <View style={styles.execAvatar}>
                <Text style={styles.execAvatarText}>
                  {getInitials(selectedExecutive.Text)}
                </Text>
              </View>
            ) : (
              <View style={[styles.execAvatar, styles.execAvatarEmpty]}>
                <Ionicons name="person-outline" size={18} color={colors.textSecondary} />
              </View>
            )}
            <View style={styles.execSelectorTextWrap}>
              <Text
                style={
                  selectedExecutive ? styles.execSelectorValue : styles.execSelectorPlaceholder
                }
                numberOfLines={1}
              >
                {selectedExecutive?.Text || 'Choose Branch Executive'}
              </Text>
              {selectedExecutive && (
                <Text style={styles.execSelectorHint}>Tap to switch executive</Text>
              )}
            </View>
            <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Step 2: Select Districts */}
        {selectedUserId !== null && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleGroup}>
                <Text style={styles.sectionLabel}>Select Districts</Text>
                <View style={styles.countPill}>
                  <Text style={styles.countPillText}>
                    {effectiveDistricts.length} selected
                  </Text>
                </View>
              </View>

              {!assignedQuery.isLoading && !assignedQuery.isError && districts.length > 0 && (
                <View style={styles.bulkActions}>
                  {effectiveDistricts.length < districts.length && (
                    <TouchableOpacity
                      onPress={handleSelectAll}
                      hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                    >
                      <Text style={styles.bulkActionText}>Select all</Text>
                    </TouchableOpacity>
                  )}
                  {effectiveDistricts.length > 0 && (
                    <TouchableOpacity
                      onPress={handleClearAll}
                      hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                    >
                      <Text style={styles.bulkClearText}>Clear</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>

            {/* Selected chips summary */}
            {!assignedQuery.isLoading &&
              !assignedQuery.isError &&
              selectedDistrictItems.length > 0 && (
                <View style={styles.chipsWrap}>
                  {selectedDistrictItems.map((d) => {
                    const id = parseInt(d.Value, 10);
                    return (
                      <TouchableOpacity
                        key={d.Value}
                        style={styles.selectedChip}
                        onPress={() => toggleDistrict(id)}
                        activeOpacity={0.75}
                      >
                        <Text style={styles.selectedChipText}>{d.Text}</Text>
                        <Ionicons name="close-circle" size={15} color={colors.brandNavy} />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

            {assignedQuery.isLoading ? (
              <View style={styles.assignedLoading}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.assignedLoadingText}>Loading assigned districts...</Text>
              </View>
            ) : assignedQuery.isError ? (
              <View style={styles.assignedErrorBox}>
                <Ionicons name="alert-circle-outline" size={24} color={colors.error} />
                <Text style={styles.assignedErrorText}>
                  {assignedQuery.error?.message || 'Failed to load assigned districts'}
                </Text>
                <TouchableOpacity
                  style={styles.assignedRetryBtn}
                  onPress={() => assignedQuery.refetch()}
                >
                  <Text style={styles.assignedRetryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.districtListBox}>
                {districts.map((d, index) => {
                  const id = parseInt(d.Value, 10);
                  const checked = effectiveSet.has(id);
                  const isLast = index === districts.length - 1;
                  return (
                    <TouchableOpacity
                      key={d.Value}
                      style={[
                        styles.districtRow,
                        checked && styles.districtRowSelected,
                        !isLast && styles.districtRowBorder,
                      ]}
                      onPress={() => toggleDistrict(id)}
                      activeOpacity={0.75}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked }}
                    >
                      <Ionicons
                        name={checked ? 'checkbox' : 'square-outline'}
                        size={22}
                        color={checked ? colors.primary : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.districtText,
                          checked && styles.districtTextSelected,
                        ]}
                      >
                        {d.Text}
                      </Text>
                      {checked && (
                        <View style={styles.selectedBadge}>
                          <Text style={styles.selectedBadgeText}>Assigned</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Sticky Footer CTA */}
      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(insets.bottom, spacing.md) },
        ]}
      >
        <View style={styles.footerMetaRow}>
          <Text style={styles.footerSummaryText} numberOfLines={1}>
            {selectedExecutive
              ? `${selectedExecutive.Text} · ${effectiveDistricts.length} district${effectiveDistricts.length === 1 ? '' : 's'}`
              : `Select a ${roleTitle.toLowerCase()} to continue`}
          </Text>
          {hasUnsavedChanges && (
            <View style={styles.unsavedPill}>
              <Text style={styles.unsavedPillText}>Unsaved changes</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.assignBtn, !canSubmit && styles.assignBtnDisabled]}
          onPress={handleSave}
          disabled={!canSubmit}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          {assignMutation.isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={19} color="#FFFFFF" />
              <Text style={styles.assignBtnText}>
                {effectiveDistricts.length > 0
                  ? `Assign Districts (${effectiveDistricts.length})`
                  : 'Assign Districts'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Branch Executive Picker Bottom Sheet */}
      <Modal
        visible={execSheetVisible}
        animationType="slide"
        transparent
        statusBarTranslucent
        onRequestClose={() => setExecSheetVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setExecSheetVisible(false)}
        >
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Select {roleTitle}</Text>
                <Text style={styles.sheetSubtitle}>
                  {executives.length} {rolePlural.toLowerCase()} available
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setExecSheetVisible(false)}
                style={styles.sheetCloseBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={executives}
              keyExtractor={(item) => item.Value}
              contentContainerStyle={styles.execListContent}
              renderItem={({ item }) => {
                const active = selectedUserId === parseInt(item.Value, 10);
                return (
                  <TouchableOpacity
                    style={[styles.execOption, active && styles.execOptionActive]}
                    onPress={() => handleSelectExecutive(item)}
                    activeOpacity={0.75}
                  >
                    <View
                      style={[
                        styles.execOptionAvatar,
                        active && styles.execOptionAvatarActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.execOptionAvatarText,
                          active && styles.execOptionAvatarTextActive,
                        ]}
                      >
                        {getInitials(item.Text)}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.execOptionText,
                        active && styles.execOptionTextActive,
                      ]}
                    >
                      {item.Text}
                    </Text>
                    <Ionicons
                      name={active ? 'checkmark-circle' : 'radio-button-off'}
                      size={22}
                      color={active ? colors.primary : colors.disabled}
                    />
                  </TouchableOpacity>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    titleStrip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.card,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm + 4,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    titleIconWell: {
      width: 38,
      height: 38,
      borderRadius: radius.sm,
      backgroundColor: colors.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleTextWrap: {
      flex: 1,
    },
    headerTitle: {
      fontSize: platform.normalize.fontSize.h3,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    headerSubtitle: {
      fontSize: typography.small,
      color: colors.textSecondary,
      marginTop: 1,
    },
    modeBar: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.sm,
      gap: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modeTab: {
      flex: 1,
      minHeight: platform.button.sm.minHeight,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.sm,
    },
    modeTabActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    modeTabText: {
      fontSize: platform.normalize.fontSize.caption,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    modeTabTextActive: {
      color: '#FFFFFF',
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
    scroll: {
      flex: 1,
    },
    content: {
      padding: spacing.md,
      gap: spacing.md,
      paddingBottom: spacing.xl,
    },
    sectionCard: {
      backgroundColor: colors.card,
      borderRadius: radius.md,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      gap: spacing.sm + 4,
      ...(platform.elevation.card as any),
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    sectionTitleGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      flex: 1,
    },
    sectionLabel: {
      fontSize: typography.body,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    requiredMark: {
      color: colors.error,
    },
    countPill: {
      backgroundColor: colors.brandTint,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: radius.sm,
    },
    countPillText: {
      fontSize: typography.micro,
      fontWeight: '700',
      color: colors.brandNavy,
    },
    bulkActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    bulkActionText: {
      fontSize: typography.caption,
      fontWeight: '600',
      color: colors.primary,
    },
    bulkClearText: {
      fontSize: typography.caption,
      fontWeight: '600',
      color: colors.error,
    },
    execSelectorBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.background,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      paddingVertical: 6,
      minHeight: 48,
    },
    execAvatar: {
      width: 38,
      height: 38,
      borderRadius: radius.full,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    execAvatarEmpty: {
      backgroundColor: colors.border,
    },
    execAvatarText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    execSelectorTextWrap: {
      flex: 1,
    },
    execSelectorValue: {
      fontSize: typography.body,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    execSelectorPlaceholder: {
      fontSize: typography.body,
      color: colors.textSecondary,
    },
    execSelectorHint: {
      fontSize: typography.small,
      color: colors.textSecondary,
      marginTop: 1,
    },
    chipsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs + 2,
    },
    selectedChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.brandTint,
      borderRadius: radius.sm,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    selectedChipText: {
      fontSize: typography.small,
      fontWeight: '600',
      color: colors.brandNavy,
    },
    districtListBox: {
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    districtRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 12,
      minHeight: 48,
      gap: spacing.sm,
      backgroundColor: colors.card,
    },
    districtRowSelected: {
      backgroundColor: colors.primary + '12',
    },
    districtRowBorder: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    districtText: {
      flex: 1,
      fontSize: typography.body,
      fontWeight: '500',
      color: colors.textPrimary,
    },
    districtTextSelected: {
      fontWeight: '700',
      color: colors.brandNavy,
    },
    selectedBadge: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.primary + '40',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.sm,
    },
    selectedBadgeText: {
      fontSize: typography.micro,
      fontWeight: '600',
      color: colors.primary,
    },
    assignedLoading: {
      paddingVertical: spacing.lg,
      alignItems: 'center',
      gap: spacing.sm,
    },
    assignedLoadingText: {
      fontSize: typography.caption,
      color: colors.textSecondary,
    },
    assignedErrorBox: {
      padding: spacing.md,
      borderRadius: radius.md,
      backgroundColor: '#FEF2F2',
      alignItems: 'center',
      gap: spacing.sm,
    },
    assignedErrorText: {
      fontSize: typography.caption,
      color: colors.error,
      textAlign: 'center',
    },
    assignedRetryBtn: {
      minHeight: platform.button.sm.minHeight,
      paddingHorizontal: platform.button.sm.paddingHorizontal,
      backgroundColor: colors.primary,
      borderRadius: platform.button.sm.borderRadius,
      alignItems: 'center',
      justifyContent: 'center',
    },
    assignedRetryText: {
      color: '#FFFFFF',
      fontSize: typography.caption,
      fontWeight: '600',
    },
    stickyFooter: {
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm + 2,
      paddingBottom: spacing.sm + 4,
      gap: spacing.sm,
    },
    footerMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    footerSummaryText: {
      flex: 1,
      fontSize: typography.small,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    unsavedPill: {
      backgroundColor: colors.warning + '22',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.sm,
    },
    unsavedPillText: {
      fontSize: typography.micro,
      fontWeight: '700',
      color: '#B45309',
    },
    assignBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      backgroundColor: colors.primary,
      minHeight: platform.button.lg.minHeight,
      borderRadius: platform.button.lg.borderRadius,
    },
    assignBtnDisabled: {
      backgroundColor: colors.disabled,
    },
    assignBtnText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
      gap: spacing.sm,
    },
    loadingText: {
      fontSize: typography.body,
      color: colors.textSecondary,
    },
    retryBtn: {
      marginTop: spacing.xs,
      minHeight: platform.button.md.minHeight,
      paddingHorizontal: spacing.lg,
      backgroundColor: colors.primary,
      borderRadius: platform.button.md.borderRadius,
      alignItems: 'center',
      justifyContent: 'center',
    },
    retryBtnText: {
      color: '#FFFFFF',
      fontSize: typography.body,
      fontWeight: '700',
    },
    // ── Executive Picker Bottom Sheet ──────────────────────────────────────
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: radius.lg,
      borderTopRightRadius: radius.lg,
      maxHeight: '72%',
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
    sheetSubtitle: {
      fontSize: typography.small,
      color: colors.textSecondary,
      marginTop: 2,
    },
    sheetCloseBtn: {
      width: 36,
      height: 36,
      borderRadius: radius.full,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    execListContent: {
      padding: spacing.md,
      gap: spacing.sm,
    },
    execOption: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      minHeight: 56,
      gap: spacing.sm,
    },
    execOptionActive: {
      borderColor: colors.primary,
      backgroundColor: colors.primary + '0D',
    },
    execOptionAvatar: {
      width: 38,
      height: 38,
      borderRadius: radius.full,
      backgroundColor: colors.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    execOptionAvatarActive: {
      backgroundColor: colors.primary,
    },
    execOptionAvatarText: {
      fontSize: typography.body,
      fontWeight: '700',
      color: colors.brandNavy,
    },
    execOptionAvatarTextActive: {
      color: '#FFFFFF',
    },
    execOptionText: {
      flex: 1,
      fontSize: typography.body,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    execOptionTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },
  }),
);
