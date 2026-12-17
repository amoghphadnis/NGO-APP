/**
 * Assign Role Screen (Admin / Admin(CEO))
 *
 * Web menu: "Assign Role" admin page.
 * Both User and Roles select boxes plus the Assign button remain visible;
 * Roles select box and Assign button stay disabled until a user is selected.
 * POST /api/assign-role/update updates the user's SelectedRoles.
 * Admin-only per web parity.
 */

import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { assignRoleApi } from '@/api/admin/assignRoleApi';
import AppFooter from '@/components/common/AppFooter';
import ModalSelectField from '@/components/common/ModalSelectField';
import VPInputField from '@/components/common/VPInputField';
import AppTopBar from '@/components/layout/AppTopBar';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { safeGoBack } from '@/utils/navigateToDashboard';
import { canAssignRoles, formatRoleLabel } from '@/utils/roleUtils';
import { withInterFontStyles } from '@/theme/interFont';

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

export default function AssignRoleScreen() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const [rolesModalVisible, setRolesModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const userCanAssign = canAssignRoles(user?.Role);

  const usersQuery = useQuery({
    queryKey: assignRoleApi.queryKeys.users(),
    queryFn: () => assignRoleApi.getUsers(),
    enabled: userCanAssign,
  });

  const rolesQuery = useQuery({
    queryKey: assignRoleApi.queryKeys.roles(),
    queryFn: () => assignRoleApi.getRoles(),
    enabled: userCanAssign,
  });

  const userDetailQuery = useQuery({
    queryKey: assignRoleApi.queryKeys.user(selectedUserId ?? 0),
    queryFn: () => assignRoleApi.getUser(selectedUserId!),
    enabled: userCanAssign && selectedUserId !== null,
  });

  // Use server-fetched SelectedRoles until the admin starts changing roles.
  const effectiveRoles = dirty
    ? selectedRoles
    : userDetailQuery.data?.SelectedRoles ?? [];

  const assignMutation = useMutation({
    mutationFn: (vars: { id: number; roles: string[] }) =>
      assignRoleApi.updateRoles({ Id: vars.id, SelectedRoles: vars.roles }),
    onSuccess: (res) => {
      setDirty(false);
      queryClient.invalidateQueries({ queryKey: assignRoleApi.queryKeys.all });
      queryClient.invalidateQueries({ queryKey: ['userManagement'] });
      showAlert('Success', res.message || 'Roles assigned successfully.');
    },
    onError: (err: any) =>
      showAlert('Error', err?.message || 'Failed to assign roles'),
  });

  const users = usersQuery.data || [];
  const roles = rolesQuery.data || [];
  const selectedUser = userDetailQuery.data ?? users.find((u) => u.Id === selectedUserId);

  const rolesSelectDisabled =
    selectedUserId === null || userDetailQuery.isLoading || userDetailQuery.isError;
  const assignDisabled =
    rolesSelectDisabled || assignMutation.isPending || effectiveRoles.length === 0;

  const rolesDisplayValue =
    selectedUserId === null
      ? ''
      : userDetailQuery.isLoading
        ? 'Loading user roles...'
        : effectiveRoles.map(formatRoleLabel).join(', ');

  const handleSelectUser = (id: number) => {
    setSelectedUserId(id);
    setSelectedRoles([]);
    setDirty(false);
  };

  const toggleRole = (role: string) => {
    const next = effectiveRoles.includes(role)
      ? effectiveRoles.filter((r) => r !== role)
      : [...effectiveRoles, role];
    setSelectedRoles(next);
    setDirty(true);
  };

  const handleAssign = () => {
    if (!selectedUserId) {
      showAlert('Missing details', 'Please select a user.');
      return;
    }
    if (effectiveRoles.length === 0) {
      showAlert('Missing details', 'Select at least one role.');
      return;
    }
    assignMutation.mutate({ id: selectedUserId, roles: effectiveRoles });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      usersQuery.refetch(),
      rolesQuery.refetch(),
      selectedUserId !== null ? userDetailQuery.refetch() : Promise.resolve(),
    ]);
    setRefreshing(false);
  };

  if (!userCanAssign) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar onBackPress={() => safeGoBack('/pdashboard')} />
        <View style={styles.centerContainer}>
          <Ionicons name="lock-closed-outline" size={48} color={colors.textSecondary} />
          <Text style={styles.errorText}>
            Only Admin accounts can assign roles.
          </Text>
        </View>
        <AppFooter />
      </SafeAreaView>
    );
  }

  if (usersQuery.isLoading || rolesQuery.isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar onBackPress={() => safeGoBack('/pdashboard')} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
        <AppFooter />
      </SafeAreaView>
    );
  }

  if (usersQuery.isError || rolesQuery.isError) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar onBackPress={() => safeGoBack('/pdashboard')} />
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={styles.errorText}>
            {usersQuery.error?.message ||
              rolesQuery.error?.message ||
              'Failed to load data'}
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={handleRefresh}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
        <AppFooter />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppTopBar onBackPress={() => safeGoBack('/pdashboard')} />
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.titleIconWell}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Assign Role</Text>
            <Text style={styles.headerSubtitle}>
              Assign or update user roles
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.card}>
          <ModalSelectField<number>
            label="User"
            value={selectedUserId ?? undefined}
            options={users.map((u) => ({
              label: `${u.Name} (${u.Role ? formatRoleLabel(u.Role) : 'no role'})`,
              value: u.Id,
            }))}
            onChange={handleSelectUser}
            modalTitle="Select User"
            required
          />

          {selectedUserId !== null && userDetailQuery.isError ? (
            <View style={styles.detailErrorBox}>
              <Text style={styles.detailErrorText}>
                {userDetailQuery.error?.message || 'Failed to load user roles'}
              </Text>
              <TouchableOpacity
                style={styles.detailRetryBtn}
                onPress={() => userDetailQuery.refetch()}
              >
                <Text style={styles.detailRetryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : selectedUser ? (
            <View style={styles.userSummary}>
              <Text style={styles.userEmail}>{selectedUser.Email}</Text>
              <Text style={styles.currentRole}>
                Current roles:{' '}
                {userDetailQuery.isLoading
                  ? 'Loading...'
                  : userDetailQuery.data?.SelectedRoles?.length
                    ? userDetailQuery.data.SelectedRoles.map(formatRoleLabel).join(', ')
                    : selectedUser.Role
                      ? formatRoleLabel(selectedUser.Role)
                      : 'None'}
              </Text>
            </View>
          ) : null}

          <TouchableOpacity
            activeOpacity={0.8}
            disabled={rolesSelectDisabled}
            onPress={() => setRolesModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Select Roles"
            accessibilityState={{ disabled: rolesSelectDisabled }}
          >
            <View pointerEvents="none">
              <VPInputField
                label="Roles"
                value={rolesDisplayValue}
                placeholder={
                  selectedUserId === null ? 'Select a user first' : 'Select roles'
                }
                editable={false}
                disabled={rolesSelectDisabled}
                required
                rightIcon={
                  <Ionicons
                    name="chevron-down"
                    size={20}
                    color={colors.textSecondary}
                    style={styles.dropdownIcon}
                  />
                }
              />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveBtn, assignDisabled && styles.saveBtnDisabled]}
            onPress={handleAssign}
            disabled={assignDisabled}
            activeOpacity={0.8}
          >
            {assignMutation.isPending ? (
              <ActivityIndicator size="small" color={colors.card} />
            ) : (
              <Text style={styles.saveBtnText}>
                {effectiveRoles.length > 0
                  ? `Assign Roles (${effectiveRoles.length})`
                  : 'Assign Roles'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.listFooter}>
          <AppFooter />
        </View>
      </ScrollView>

      <Modal
        transparent
        visible={rolesModalVisible}
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setRolesModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.modalOverlay}
          onPress={() => setRolesModalVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={styles.modalContainer}
          >
            <Text style={styles.modalTitle}>Select Roles</Text>

            <ScrollView style={styles.optionsList} nestedScrollEnabled>
              {roles.map((role) => {
                const isSelected = effectiveRoles.includes(role);
                return (
                  <TouchableOpacity
                    key={role}
                    style={styles.optionRow}
                    onPress={() => toggleRole(role)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isSelected }}
                  >
                    <Text style={styles.optionText}>{formatRoleLabel(role)}</Text>
                    <Ionicons
                      name={isSelected ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={isSelected ? colors.primary : colors.textSecondary}
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              style={styles.modalDoneBtn}
              onPress={() => setRolesModalVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.modalDoneText}>
                Done ({effectiveRoles.length} selected)
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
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
  header: {
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  titleIconWell: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primary + '14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: platform.normalize.fontSize.h2,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  content: {
    flexGrow: 1,
    padding: spacing.md,
    paddingBottom: 0,
  },
  listFooter: {
    marginTop: 'auto',
    marginHorizontal: -spacing.md,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    ...(platform.elevation.card as any),
  },
  dropdownIcon: {
    marginLeft: 4,
  },
  detailErrorBox: {
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
  },
  detailErrorText: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.error,
    textAlign: 'center',
  },
  detailRetryBtn: {
    marginTop: spacing.sm,
    minHeight: platform.button.xs.minHeight,
    paddingHorizontal: platform.button.xs.paddingHorizontal,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: platform.button.xs.borderRadius,
  },
  detailRetryText: {
    color: colors.card,
    fontSize: platform.button.xs.fontSize,
    fontWeight: platform.button.xs.fontWeight,
  },
  userSummary: {
    marginBottom: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  userEmail: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  currentRole: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  saveBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: platform.button.md.borderRadius,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.5,
    ...platform.button.disabledFlat,
  },
  saveBtnText: {
    color: colors.card,
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.form.screenHorizontal,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.card,
    borderRadius: spacing.form.borderRadius,
    padding: spacing.form.cardPadding,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  modalTitle: {
    fontSize: platform.normalize.fontSize.h2,
    lineHeight: platform.normalize.lineHeight.h2,
    color: colors.textPrimary,
    marginBottom: spacing.form.fieldSpacing,
    fontWeight: '600',
  },
  optionsList: {
    maxHeight: 380,
    flexGrow: 0,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: platform.input.paddingVertical,
    paddingHorizontal: platform.input.paddingHorizontal,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionText: {
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    color: colors.textPrimary,
  },
  modalDoneBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: platform.button.md.borderRadius,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDoneText: {
    color: colors.card,
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
  },
  centerContainer: {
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
    paddingVertical: 0,
    backgroundColor: colors.primary,
    borderRadius: platform.button.sm.borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtnText: {
    color: colors.card,
    fontSize: platform.button.sm.fontSize,
    lineHeight: platform.button.sm.lineHeight,
    fontWeight: platform.button.sm.fontWeight,
  },
}));
