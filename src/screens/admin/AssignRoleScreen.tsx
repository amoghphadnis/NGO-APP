/**
 * Assign Role Screen (Admin / Admin(CEO))
 *
 * Web menu: "Assign Role" admin page.
 * Pick a user -> inspect/toggle assigned roles -> POST /api/assign-role/update
 * updates the user's SelectedRoles.
 * Admin-only per web parity.
 */

import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { assignRoleApi } from '@/api/assignRoleApi';
import AppFooter from '@/components/common/AppFooter';
import ModalSelectField from '@/components/common/ModalSelectField';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { safeGoBack } from '@/utils/navigateToDashboard';
import { canAssignRoles, formatRoleLabel } from '@/utils/roleUtils';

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

  // Use server-fetched SelectedRoles until the admin starts toggling checkboxes.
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
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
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
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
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
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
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
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => safeGoBack('/pdashboard')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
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

          {selectedUserId !== null && (
            <>
              {userDetailQuery.isLoading ? (
                <ActivityIndicator
                  size="small"
                  color={colors.primary}
                  style={styles.detailLoader}
                />
              ) : userDetailQuery.isError ? (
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
              ) : (
                <>
                  {selectedUser && (
                    <View style={styles.userSummary}>
                      <Text style={styles.userEmail}>{selectedUser.Email}</Text>
                      <Text style={styles.currentRole}>
                        Current roles:{' '}
                        {userDetailQuery.data?.SelectedRoles?.length
                          ? userDetailQuery.data.SelectedRoles.map(formatRoleLabel).join(', ')
                          : selectedUser.Role
                            ? formatRoleLabel(selectedUser.Role)
                            : 'None'}
                      </Text>
                    </View>
                  )}

                  <Text style={styles.sectionLabel}>
                    Roles <Text style={styles.requiredStar}>*</Text>
                  </Text>

                  <View style={styles.roleList}>
                    {roles.map((role) => {
                      const checked = effectiveRoles.includes(role);
                      return (
                        <TouchableOpacity
                          key={role}
                          style={[styles.roleRow, checked && styles.roleRowChecked]}
                          onPress={() => toggleRole(role)}
                          activeOpacity={0.7}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked }}
                        >
                          <Ionicons
                            name={checked ? 'checkbox' : 'square-outline'}
                            size={22}
                            color={checked ? colors.primary : colors.textSecondary}
                          />
                          <Text style={styles.roleText}>
                            {formatRoleLabel(role)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.saveBtn,
                      (assignMutation.isPending || effectiveRoles.length === 0) &&
                        styles.saveBtnDisabled,
                    ]}
                    onPress={handleAssign}
                    disabled={assignMutation.isPending || effectiveRoles.length === 0}
                    activeOpacity={0.8}
                  >
                    {assignMutation.isPending ? (
                      <ActivityIndicator size="small" color={colors.card} />
                    ) : (
                      <Text style={styles.saveBtnText}>
                        Assign Roles ({effectiveRoles.length})
                      </Text>
                    )}
                  </TouchableOpacity>
                </>
              )}
            </>
          )}
        </View>
      </ScrollView>

      <AppFooter />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: spacing.sm,
    padding: spacing.xs,
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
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
    padding: spacing.md,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.lg,
    ...(platform.elevation.card as any),
  },
  detailLoader: {
    marginVertical: spacing.md,
  },
  detailErrorBox: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: 8,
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: 6,
  },
  detailRetryText: {
    color: colors.card,
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '600',
  },
  userSummary: {
    marginBottom: spacing.md,
    padding: spacing.sm,
    borderRadius: 8,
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
  sectionLabel: {
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  requiredStar: {
    color: colors.error,
  },
  roleList: {
    gap: spacing.xs,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 44,
  },
  roleRowChecked: {
    borderColor: colors.primary,
    backgroundColor: '#EEF2FF',
  },
  roleText: {
    fontSize: platform.normalize.fontSize.body,
    color: colors.textPrimary,
    flex: 1,
  },
  saveBtn: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: colors.card,
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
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
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  retryBtnText: {
    color: colors.card,
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
  },
});
