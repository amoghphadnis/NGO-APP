/**
 * User Management Screen (Admin / Admin(CEO))
 *
 * Lists registered users in two tabs — Pending (awaiting approval) and
 * Active (employees).
 * - Pending tab: Approve / Reject via /api/user-approval/* (no Edit button).
 * - Active tab: Deactivate, Edit (Email & Password via PUT /api/employeeslist/update),
 *   and Delete (DELETE /api/employeeslist/delete/{id}).
 */

import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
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
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ManagedUser,
  userManagementApi,
} from '@/api/admin/userManagementApi';
import AppFooter from '@/components/common/AppFooter';
import VPInputField from '@/components/common/VPInputField';
import AppTopBar from '@/components/layout/AppTopBar';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { safeGoBack } from '@/utils/navigateToDashboard';
import { canManageUsers, formatRoleLabel } from '@/utils/roleUtils';
import { withInterFontStyles } from '@/theme/interFont';

type Tab = 'pending' | 'active';

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

function confirmAction(title: string, message: string, confirmLabel: string, onConfirm: () => void) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.confirm === 'function') {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}

export default function UserManagementScreen() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<Tab>('pending');
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState<ManagedUser | null>(null);

  const userCanManage = canManageUsers(user?.Role);

  const pendingQuery = useQuery({
    queryKey: ['userManagement', 'pending'],
    queryFn: () => userManagementApi.getPendingUsers(),
    enabled: userCanManage,
  });

  const activeQuery = useQuery({
    queryKey: ['userManagement', 'active'],
    queryFn: () => userManagementApi.getActiveUsers(),
    enabled: userCanManage,
  });

  const invalidateUsers = () => {
    queryClient.invalidateQueries({ queryKey: ['userManagement'] });
    queryClient.invalidateQueries({ queryKey: ['assignRole'] });
  };

  const approveMutation = useMutation({
    mutationFn: (id: number) => userManagementApi.approvePendingUser(id),
    onSuccess: (res) => {
      invalidateUsers();
      showAlert('Success', res.message || 'User approved.');
    },
    onError: (err: any) => showAlert('Error', err?.message || 'Failed to approve user'),
  });

  const rejectMutation = useMutation({
    mutationFn: (id: number) => userManagementApi.rejectPendingUser(id),
    onSuccess: (res) => {
      invalidateUsers();
      showAlert('Success', res.message || 'User rejected.');
    },
    onError: (err: any) => showAlert('Error', err?.message || 'Failed to reject user'),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: number) => userManagementApi.toggleStatus(id),
    onSuccess: (result) => {
      invalidateUsers();
      showAlert('Success', result.newStatus ? 'User approved & activated.' : 'User deactivated.');
    },
    onError: (err: any) => showAlert('Error', err?.message || 'Failed to update user status'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => userManagementApi.deleteEmployee(id),
    onSuccess: (res) => {
      invalidateUsers();
      showAlert('Success', res.message || 'Employee deleted.');
    },
    onError: (err: any) => showAlert('Error', err?.message || 'Failed to delete employee'),
  });

  const activeList = tab === 'pending' ? pendingQuery : activeQuery;
  const users = activeList.data || [];
  const isMutating =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    deactivateMutation.isPending ||
    deleteMutation.isPending;

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([pendingQuery.refetch(), activeQuery.refetch()]);
    setRefreshing(false);
  };

  const confirmRemove = (u: ManagedUser) => {
    const isPending = tab === 'pending';
    confirmAction(
      isPending ? 'Reject User' : 'Delete Employee',
      isPending
        ? `Reject ${u.Name} (${u.Email})?`
        : `Delete ${u.Name} (${u.Email})? This cannot be undone.`,
      isPending ? 'Reject' : 'Delete',
      () => (isPending ? rejectMutation.mutate(u.Id) : deleteMutation.mutate(u.Id))
    );
  };

  const renderItem = ({ item }: { item: ManagedUser }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <Text style={styles.userName} numberOfLines={1}>{item.Name}</Text>
          <Text style={styles.subText} numberOfLines={1}>{item.Email}</Text>
        </View>
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>{formatRoleLabel(item.Role)}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        {item.Mobile ? <InfoRow label="Mobile" value={item.Mobile} /> : null}
        {item.District || item.OtherDistrict ? (
          <InfoRow label="District" value={item.District || item.OtherDistrict} />
        ) : null}
        {item.Taluk ? <InfoRow label="Taluk" value={item.Taluk} /> : null}
      </View>

      <View style={styles.cardActions}>
        {tab === 'pending' ? (
          <>
            <TouchableOpacity
              style={[styles.actionBtn, styles.activateBtn]}
              onPress={() => approveMutation.mutate(item.Id)}
              disabled={isMutating}
            >
              <Ionicons name="checkmark-circle" size={platform.button.sm.iconSize} color={colors.card} />
              <Text style={styles.actionBtnText} numberOfLines={1}>Approve</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.deleteBtn]}
              onPress={() => confirmRemove(item)}
              disabled={isMutating}
            >
              <Ionicons name="close-circle" size={platform.button.sm.iconSize} color={colors.card} />
              <Text style={styles.actionBtnText} numberOfLines={1}>Reject</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity
              style={[styles.actionBtn, styles.deactivateBtn]}
              onPress={() => deactivateMutation.mutate(item.Id)}
              disabled={isMutating}
            >
              <Ionicons name="pause-circle" size={platform.button.sm.iconSize} color={colors.card} />
              <Text style={styles.actionBtnText} numberOfLines={1}>Disable</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.editBtn]}
              onPress={() => setEditing(item)}
              disabled={isMutating}
            >
              <Ionicons name="create-outline" size={platform.button.sm.iconSize} color={colors.card} />
              <Text style={styles.actionBtnText} numberOfLines={1}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.deleteBtn]}
              onPress={() => confirmRemove(item)}
              disabled={isMutating}
            >
              <Ionicons name="trash-outline" size={platform.button.sm.iconSize} color={colors.card} />
              <Text style={styles.actionBtnText} numberOfLines={1}>Delete</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );

  if (!userCanManage) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar onBackPress={() => safeGoBack('/pdashboard')} />
        <View style={styles.errorContainer}>
          <Ionicons name="lock-closed-outline" size={48} color={colors.textSecondary} />
          <Text style={styles.errorText}>
            Only Admin accounts can manage users.
          </Text>
        </View>
        <AppFooter />
      </SafeAreaView>
    );
  }

  if (activeList.isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar onBackPress={() => safeGoBack('/pdashboard')} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading users...</Text>
        </View>
        <AppFooter />
      </SafeAreaView>
    );
  }

  if (activeList.isError) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppTopBar onBackPress={() => safeGoBack('/pdashboard')} />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={styles.errorText}>
            {activeList.error?.message || 'Failed to load users'}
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
            <Ionicons name="people-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>User Management</Text>
            <Text style={styles.headerSubtitle}>
              {pendingQuery.data?.length ?? 0} pending · {activeQuery.data?.length ?? 0} active
            </Text>
          </View>
        </View>

        <View style={styles.tabRow}>
          {(['pending', 'active'] as Tab[]).map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tab, tab === t && styles.tabActive]}
              onPress={() => setTab(t)}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t === 'pending' ? `Pending (${pendingQuery.data?.length ?? 0})` : `Active (${activeQuery.data?.length ?? 0})`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.Id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={<AppFooter />}
        ListFooterComponentStyle={styles.listFooter}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={48} color={colors.textSecondary} />
            <Text style={styles.emptyText}>
              {tab === 'pending' ? 'No users awaiting approval' : 'No active users'}
            </Text>
          </View>
        }
      />

      <EditEmployeeModal
        key={editing?.Id ?? 'closed'}
        user={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          invalidateUsers();
        }}
      />
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

interface EditEmployeeModalProps {
  user: ManagedUser | null;
  onClose: () => void;
  onSaved: () => void;
}

function EditEmployeeModal({ user, onClose, onSaved }: EditEmployeeModalProps) {
  const [email, setEmail] = useState(() => user?.Email ?? '');
  const [password, setPassword] = useState('');

  const updateMutation = useMutation({
    mutationFn: (payload: { Id: number; Email: string; Password?: string }) =>
      userManagementApi.updateEmployee(payload),
    onSuccess: (res) => {
      showAlert('Success', res.message || 'Employee updated.');
      onSaved();
    },
    onError: (err: any) => showAlert('Error', err?.message || 'Failed to update employee'),
  });

  if (!user) return null;

  const handleSave = () => {
    if (!email.trim()) {
      showAlert('Missing details', 'Email is required.');
      return;
    }
    updateMutation.mutate({
      Id: user.Id,
      Email: email.trim(),
      ...(password.trim() ? { Password: password.trim() } : {}),
    });
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Edit Employee</Text>
          <View style={styles.modalUserSummary}>
            <Text style={styles.modalUserName}>{user.Name}</Text>
            <Text style={styles.modalUserRole}>{formatRoleLabel(user.Role)}</Text>
          </View>
          <ScrollView style={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <VPInputField
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              required
            />
            <VPInputField
              label="New Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Leave blank to keep current password"
              secureTextEntry
            />
          </ScrollView>
          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[styles.modalBtn, styles.modalCancelBtn]}
              onPress={onClose}
              disabled={updateMutation.isPending}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBtn, styles.modalSaveBtn]}
              onPress={handleSave}
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                <ActivityIndicator size="small" color={colors.card} />
              ) : (
                <Text style={styles.modalActionText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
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
  tabRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tabTextActive: {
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
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...(platform.elevation.card as any),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  cardHeaderLeft: {
    flex: 1,
    marginRight: spacing.sm,
  },
  userName: {
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  subText: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  roleBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  roleBadgeText: {
    color: colors.card,
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '600',
  },
  cardBody: {
    gap: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  infoLabel: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    flex: 0.4,
  },
  infoValue: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textPrimary,
    flex: 0.6,
    textAlign: 'right',
  },
  cardActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 0,
    borderRadius: platform.button.sm.borderRadius,
    gap: 4,
  },
  activateBtn: {
    backgroundColor: colors.success,
  },
  deactivateBtn: {
    backgroundColor: colors.warning,
  },
  editBtn: {
    backgroundColor: colors.primary,
  },
  deleteBtn: {
    backgroundColor: colors.error,
  },
  actionBtnText: {
    color: colors.card,
    fontSize: platform.button.sm.fontSize,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.sm,
    fontSize: platform.normalize.fontSize.body,
    color: colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: spacing.xxxl,
  },
  emptyText: {
    marginTop: spacing.md,
    fontSize: platform.normalize.fontSize.body,
    color: colors.textSecondary,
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
    maxWidth: 420,
    maxHeight: '85%',
  },
  modalScroll: {
    flexGrow: 0,
  },
  modalTitle: {
    fontSize: platform.normalize.fontSize.h2,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  modalUserSummary: {
    marginBottom: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  modalUserName: {
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  modalUserRole: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  modalBtn: {
    flex: 1,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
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
  modalSaveBtn: {
    backgroundColor: colors.primary,
  },
  modalActionText: {
    color: colors.card,
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
  },
}));
