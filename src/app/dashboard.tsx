import { dashboardApi } from '@/api/dashboardApi';
import AppFooter from '@/components/common/AppFooter';
import DashboardStatCard from '@/components/common/DashboardStatCard';
import LogoutButton from '@/components/common/LogoutButton';
import AppTopBar from '@/components/layout/AppTopBar';
import DashboardDrawer, { useDashboardDrawer } from '@/components/layout/DashboardDrawer';
import { useAuthStore } from '@/store/useAuthStore';
import { useDashboardBackToLanding } from '@/hooks/useDashboardBackToLanding';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { DashboardError, DashboardErrorCode, DashboardResponseDto } from '@/types/dashboard';
import { canAssignVolunteers, formatRoleLabel } from '@/utils/roleUtils';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    FlatList,
    Platform,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface StatCardConfig {
  label: string;
  field: keyof DashboardResponseDto['notifications'];
  icon: React.ComponentProps<typeof Ionicons>['name'];
  route: string;
}

const STAT_CARDS: StatCardConfig[] = [
  { label: 'PUC',          field: 'pendingPUC',              icon: 'school-outline',    route: '/approval/puc' },
  { label: 'Payana',       field: 'pendingPayana',           icon: 'bicycle-outline',   route: '/approval/payana' },
  { label: 'Professional', field: 'pendingProfessional',     icon: 'briefcase-outline', route: '/approval/professional' },
  { label: 'Semi Prof',    field: 'pendingSemiProfessional', icon: 'book-outline',      route: '/approval/semi-professional' },
];

const VOLUNTEER_CARDS = [
  { label: 'PUC',          field: 'puc',      icon: 'school-outline' as const,    route: '/volunteer/puc' },
  { label: 'Payana',       field: 'payana',   icon: 'bicycle-outline' as const,   route: '/volunteer/payana' },
  { label: 'Professional', field: 'prof',     icon: 'briefcase-outline' as const, route: '/volunteer/professional' },
  { label: 'Semi Prof',    field: 'semiProf', icon: 'book-outline' as const,      route: '/volunteer/semi-professional' },
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

function SkeletonCard() {
  return <View style={styles.skeletonCard} />;
}

export default function DashboardScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const drawer = useDashboardDrawer({ dashboard });
  const handleBackToLanding = useDashboardBackToLanding();

  const performLogout = useCallback(() => {
    logout();
    router.replace('/');
  }, [logout, router]);

  const fetchDashboard = useCallback(async () => {
    try {
      setError(null);
      const data = await dashboardApi.getDashboard();
      setDashboard(data);
    } catch (e) {
      if (e instanceof DashboardError) {
        if (
          e.code === DashboardErrorCode.SESSION_EXPIRED ||
          e.code === DashboardErrorCode.SESSION_INVALID
        ) {
          logout();
          router.replace('/');
          return;
        }
        setError(e.message);
      } else {
        setError('Unable to load dashboard. Please try again.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [logout, router]);

  useEffect(() => {
    void Promise.resolve().then(fetchDashboard);
  }, [fetchDashboard]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboard();
  }, [fetchDashboard]);

  const getCountForCard = (field: StatCardConfig['field']): number => {
    return dashboard?.notifications?.[field] ?? 0;
  };

  const notificationCount = dashboard?.totalPending ?? 0;

  const isVolunteer = user?.Role === 'Volunteer';

  const renderStatCard = ({ item }: { item: any }) => (
    <DashboardStatCard
      icon={item.icon}
      title={item.label}
      count={isVolunteer ? undefined : getCountForCard(item.field)}
      subtitle={isVolunteer ? 'Assigned visits' : undefined}
      loading={loading}
      onPress={() => (router.push as any)(item.route)}
    />
  );

  const renderHeader = () => {
    const userName = user?.UserName?.trim() || '—';
    const userInitials = getInitials(user?.UserName?.trim() || 'VP') || 'VP';
    const roleLabel = formatRoleLabel(user?.Role);
    const districtLabel = user?.District?.trim() || '—';

    return (
    <>
      <View style={styles.welcomeCard}>
        <View style={styles.welcomeHeaderRow}>
          <View style={styles.welcomeAvatar}>
            <Text style={styles.welcomeAvatarText}>{userInitials}</Text>
          </View>
          <View style={styles.welcomeIdentity}>
            <Text style={styles.welcomeGreeting}>Welcome back,</Text>
            <Text style={styles.welcomeName} numberOfLines={2}>
              {userName}
            </Text>
          </View>
          <LogoutButton onLogout={performLogout} />
        </View>

        <View style={styles.welcomeDivider} />

        <View style={styles.welcomeMetaRow}>
          <View style={styles.rolePill}>
            <Ionicons name="briefcase-outline" size={14} color={colors.primary} />
            <Text style={styles.rolePillText}>{roleLabel}</Text>
          </View>
          <View style={styles.districtPill}>
            <Ionicons name="location-outline" size={14} color={colors.primary} />
            <Text style={styles.districtPillText}>{districtLabel}</Text>
          </View>
        </View>
      </View>

      {error && (
        <View style={styles.errorCard}>
          <Ionicons name="alert-circle-outline" size={20} color={colors.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchDashboard} style={styles.retryButton} activeOpacity={0.7}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {loading && !refreshing && (
        <View style={styles.skeletonGrid}>
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </View>
      )}

      {!loading && !error && canAssignVolunteers(user?.Role) && (
        <>
          <Text style={styles.sectionTitle}>Volunteer Assignment</Text>
          {[
            { label: 'PUC',              route: '/volunteer-assignment/puc',              icon: 'school-outline' as const },
            { label: 'Payana',           route: '/volunteer-assignment/payana',           icon: 'bicycle-outline' as const },
            { label: 'Professional',     route: '/volunteer-assignment/professional',     icon: 'briefcase-outline' as const },
            { label: 'Semi Professional',route: '/volunteer-assignment/semi-professional',icon: 'book-outline' as const },
          ].map((item) => (
            <TouchableOpacity
              key={item.route}
              style={styles.quickActionCard}
              onPress={() => (router.push as any)(item.route)}
              activeOpacity={0.75}
            >
              <Ionicons name={item.icon} size={24} color={colors.primary} />
              <Text style={styles.quickActionLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          ))}
        </>
      )}

      {!loading && !error && !isVolunteer && (
        <Text style={styles.sectionTitle}>Pending Approvals</Text>
      )}
      {!loading && !error && isVolunteer && (
        <Text style={styles.sectionTitle}>Assigned House Visits</Text>
      )}
    </>
    );
  };

  const renderFooter = () => (
    <View style={styles.footerContainer}>
      <AppFooter compact />
      <Text style={styles.footerCopyright}>Copyright © Vidya Poshak 2026</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Bar */}
      <AppTopBar
        variant="menu"
        showBack
        onMenuPress={drawer.openDrawer}
        onBackPress={handleBackToLanding}
        badgeCount={notificationCount}
      />

      {/* Main content */}
      <View style={styles.mainContent}>
        <FlatList
          data={!loading && !error ? (isVolunteer ? VOLUNTEER_CARDS : STAT_CARDS) : []}
          keyExtractor={(item) => item.field}
          renderItem={renderStatCard}
          numColumns={2}
          ListHeaderComponent={renderHeader}
          columnWrapperStyle={styles.columnWrapper}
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
          style={styles.flatList}
        />
        
        {/* Sticky Footer */}
        {renderFooter()}
      </View>

      {/* Overlay Drawer */}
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    minHeight: 52,
  },
  brandContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  brandName: {
    fontSize: platform.normalize.fontSize.h3,
    lineHeight: platform.normalize.lineHeight.h3,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  drawerBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  drawerBrandText: {
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  topBarIcon: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  columnWrapper: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  welcomeCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
    }),
  },
  welcomeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + spacing.xs,
  },
  welcomeAvatar: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.brandTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeAvatarText: {
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    color: colors.brandNavy,
    fontWeight: '700',
  },
  welcomeIdentity: {
    flex: 1,
    minWidth: 0,
  },
  welcomeGreeting: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  welcomeName: {
    fontSize: platform.normalize.fontSize.h2,
    lineHeight: platform.normalize.lineHeight.h2,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  welcomeDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm + spacing.xs,
  },
  welcomeMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    backgroundColor: colors.brandTint,
    paddingHorizontal: spacing.sm + spacing.xs,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    maxWidth: '100%',
  },
  rolePillText: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.brandNavy,
    fontWeight: '600',
    flexShrink: 1,
  },
  districtPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + spacing.xs,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    maxWidth: '100%',
  },
  districtPillText: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.textPrimary,
    fontWeight: '500',
    flexShrink: 1,
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: colors.error,
    borderRadius: radius.sm,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: platform.normalize.fontSize.h3,
    lineHeight: platform.normalize.lineHeight.h3,
    color: colors.textPrimary,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  skeletonCard: {
    width: '47%',
    height: 100,
    backgroundColor: colors.border,
    borderRadius: radius.md,
    opacity: 0.5,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  errorText: {
    flex: 1,
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    color: colors.error,
  },
  retryButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.error,
    borderRadius: radius.md,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '600',
  },
  mainContent: {
    flex: 1,
  },
  flatList: {
    flex: 1,
  },
  footerContainer: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerCopyright: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.textSecondary,
  },
  quickActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 6 },
      android: { elevation: 2 },
    }),
  },
  quickActionLabel: {
    flex: 1,
    fontSize: platform.normalize.fontSize.body,
    color: colors.textPrimary,
    fontWeight: '500',
  },
}));
