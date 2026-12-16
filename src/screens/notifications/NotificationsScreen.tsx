import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDashboardQuery } from '@/hooks/api/useDashboardQuery';
import AppFooter from '@/components/common/AppFooter';
import EmptyState from '@/components/common/EmptyState';
import AppTopBar from '@/components/layout/AppTopBar';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { buildNotificationItems, NotificationItem } from '@/utils/notificationItems';
import { withInterFontStyles } from '@/theme/interFont';

const P_MANAGER_ROLES = ['Program Manager', 'Admin', 'Admin(CEO)'];

export default function NotificationsScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  const isPManager = user ? P_MANAGER_ROLES.includes(user.Role) : false;

  const {
    data,
    isLoading: loading,
    isRefetching: refreshing,
    errorMessage: error,
    refetch: fetchNotifications,
  } = useDashboardQuery(isPManager ? 'pdashboard' : 'standard');

  const notifications = useMemo(
    () => buildNotificationItems(data, user?.Role),
    [data, user?.Role]
  );

  const onRefresh = useCallback(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  const handleNotificationPress = (route: string) => {
    router.push(route as any);
  };

  const renderNotification = ({ item }: { item: NotificationItem }) => (
    <TouchableOpacity
      style={styles.notificationCard}
      onPress={() => handleNotificationPress(item.route)}
      activeOpacity={0.75}
    >
      <View style={[styles.notificationIcon, { backgroundColor: item.color + '15' }]}>
        <Ionicons name={item.icon} size={22} color={item.color} />
      </View>
      <View style={styles.notificationContent}>
        <Text style={styles.notificationTitle}>{item.title}</Text>
        <Text style={styles.notificationSub}>
          {item.count} pending item{item.count !== 1 ? 's' : ''}
        </Text>
      </View>
      <View style={styles.notificationBadge}>
        <Text style={styles.notificationBadgeText}>{item.count}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <EmptyState
      icon="notifications-off-outline"
      title="No Notifications"
      subtitle="You're all caught up! New notifications will appear here."
    />
  );

  const renderError = () => (
    <EmptyState
      icon="alert-circle-outline"
      title="Failed to load notifications"
      subtitle={error || 'Unable to load notifications. Please try again.'}
    >
      <TouchableOpacity style={styles.retryButton} onPress={() => void fetchNotifications()}>
        <Text style={styles.retryButtonText}>Retry</Text>
      </TouchableOpacity>
    </EmptyState>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppTopBar />

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        renderError()
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderNotification}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={<AppFooter compact />}
          ListFooterComponentStyle={styles.listFooter}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 52,
    gap: spacing.sm,
  },
  backButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontSize: platform.normalize.fontSize.h3,
    lineHeight: platform.normalize.lineHeight.h3,
    color: '#FFFFFF',
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    minWidth: 44,
  },
  listContent: {
    flexGrow: 1,
    padding: spacing.md,
    paddingBottom: 0,
  },
  listFooter: {
    marginTop: 'auto',
    marginHorizontal: -spacing.md,
    paddingTop: spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.sm,
    ...platform.elevation.card,
  },
  notificationIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  notificationSub: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.textSecondary,
    marginTop: 2,
  },
  notificationBadge: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    minWidth: 28,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  notificationBadgeText: {
    color: '#FFFFFF',
    fontSize: typography.small,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  emptyHeading: {
    fontSize: platform.normalize.fontSize.h2,
    lineHeight: platform.normalize.lineHeight.h2,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  errorText: {
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    color: colors.error,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
  },
}));
