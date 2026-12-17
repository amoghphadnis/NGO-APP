import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDashboardQuery } from '@/hooks/api/useDashboardQuery';
import { confirmLogout } from '@/components/common/LogoutButton';
import { DASHBOARD_MENU_ITEMS, DASHBOARD_MENU_SECTIONS } from '@/config/appContent';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { DashboardResponseDto } from '@/types/dashboard';
import { getRoleNotificationTotal } from '@/utils/notificationItems';
import { canApproveReject, canAssignVolunteers, canManageUsers, formatDisplayName, formatRoleLabel } from '@/utils/roleUtils';
import { withInterFontStyles } from '@/theme/interFont';

const DRAWER_WIDTH = 280;

interface DrawerNavItem {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  badge: number;
  route: string;
}

export interface DashboardDrawerUser {
  UserName: string;
  Role: string;
  District: string;
}

export interface DashboardDrawerProps {
  open: boolean;
  slideAnim: Animated.Value;
  backdropAnim: Animated.Value;
  onClose: () => void;
  onNavigate: (route: string) => void;
  onLogout: () => void;
  user: DashboardDrawerUser | null;
  dashboard: DashboardResponseDto | null;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

/**
 * Shared slide-out navigation drawer used by the Dashboard and Approval screens.
 */
export default function DashboardDrawer({
  open,
  slideAnim,
  backdropAnim,
  onClose,
  onNavigate,
  onLogout,
  user,
  dashboard,
}: DashboardDrawerProps) {
  const insets = useSafeAreaInsets();
  const n = dashboard?.notifications;
  const isVolunteer = user?.Role === 'Volunteer';
  const isBranchExecutive = user?.Role === 'Branch Executives';
  const userCanApprove = canApproveReject(user?.Role);

  const approvalItems: DrawerNavItem[] = userCanApprove
    ? [
        { icon: 'school-outline', label: 'PUC Student Approval', badge: n?.pendingPUC ?? 0, route: '/approval/puc' },
        { icon: 'bicycle-outline', label: 'Payana Student Approval', badge: n?.pendingPayana ?? 0, route: '/approval/payana' },
        { icon: 'briefcase-outline', label: 'New Professional Approval', badge: n?.pendingProfessional ?? 0, route: '/approval/professional' },
        { icon: 'book-outline', label: 'Semi Professional Approval', badge: n?.pendingSemiProfessional ?? 0, route: '/approval/semi-professional' },
        { icon: 'document-outline', label: 'Format 1.1 PUC Approval', badge: n?.pendingFormat1_1PUC ?? 0, route: '/approval/format11-puc' },
        { icon: 'document-outline', label: 'Format 1.1 Professional Approval', badge: n?.pendingFormat1_1Professional ?? 0, route: '/approval/format11-professional' },
        { icon: 'home-outline', label: 'PUC House Visit Approval', badge: n?.pendingHousePUC ?? 0, route: '/approval/house-visit/puc' },
        { icon: 'home-outline', label: 'Payana House Visit Approval', badge: n?.pendingHousePayana ?? 0, route: '/approval/house-visit/payana' },
        { icon: 'home-outline', label: 'Prof House Visit Approval', badge: n?.pendingHouseProfessional ?? 0, route: '/approval/house-visit/professional' },
        { icon: 'home-outline', label: 'Semi Prof House Visit Approval', badge: n?.pendingHouseSemiProfessional ?? 0, route: '/approval/house-visit/semi-professional' },
        { icon: 'refresh-outline', label: 'PUC Renewal Approval', badge: n?.pendingPUCRenewal ?? 0, route: '/approval/renewal-puc' },
        { icon: 'refresh-outline', label: 'Payana Renewal Approval', badge: n?.pendingPayanaRenewal ?? 0, route: '/approval/renewal-payana' },
        { icon: 'refresh-outline', label: 'Prof Renewal Approval', badge: n?.pendingProfessionalRenewal ?? 0, route: '/approval/renewal-professional' },
      ]
    : [];

  const volunteerItems = [
    { label: 'PUC Students', route: '/volunteer/puc', icon: 'school-outline' as const },
    { label: 'Payana Students', route: '/volunteer/payana', icon: 'bicycle-outline' as const },
    { label: 'Professional Students', route: '/volunteer/professional', icon: 'briefcase-outline' as const },
    { label: 'Semi Professional Students', route: '/volunteer/semi-professional', icon: 'book-outline' as const },
  ];

  const initials = getInitials(user?.UserName ?? 'VP');

  if (!open) return null;

  const renderNavItem = (
    item: { icon: any; label: string; route: string; badge?: number },
    iconColor: string = colors.primary
  ) => (
    <TouchableOpacity
      key={item.route + item.label}
      style={styles.drawerItem}
      onPress={() => onNavigate(item.route)}
      activeOpacity={0.7}
    >
      <Ionicons name={item.icon} size={20} color={iconColor} />
      <Text style={styles.drawerItemLabel}>{item.label}</Text>
      {(item.badge ?? 0) > 0 && (
        <View style={styles.drawerBadge}>
          <Text style={styles.drawerBadgeText}>
            {item.badge! > 99 ? '99+' : String(item.badge)}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]} />
      </TouchableWithoutFeedback>

      <Animated.View style={[styles.drawer, { transform: [{ translateX: slideAnim }] }]}>
        <View style={[styles.drawerHeader, { paddingTop: insets.top + spacing.md }]}>
          <View style={styles.drawerAvatar}>
            <Text style={styles.drawerAvatarText}>{initials}</Text>
          </View>
          <View style={styles.drawerIdentity}>
            <Text style={styles.drawerName} numberOfLines={1}>
              {formatDisplayName(user?.UserName)}
            </Text>
            <Text style={styles.drawerMeta} numberOfLines={2}>
              {formatRoleLabel(user?.Role)}
              {user?.District ? ` · ${user.District}` : ''}
            </Text>
          </View>
        </View>

        <ScrollView style={styles.drawerNav} showsVerticalScrollIndicator={false}>
          {isVolunteer && (
            <>
              <Text style={styles.drawerSectionLabel}>STUDENTS APPROVAL HOUSE VISIT</Text>
              {volunteerItems.map((item) => renderNavItem(item))}
              <View style={styles.drawerDivider} />
            </>
          )}

          {!isVolunteer && userCanApprove && (
            <>
              <Text style={styles.drawerSectionLabel}>APPROVAL / REJECT</Text>
              {approvalItems.map((item) => renderNavItem(item))}
              <View style={styles.drawerDivider} />
            </>
          )}

          {!isVolunteer && isBranchExecutive && (
            <>
              <Text style={styles.drawerSectionLabel}>PAYANA STUDENTS</Text>
              {renderNavItem({ icon: 'star-outline', label: 'New Payana Application', route: '/form-engine?formType=payana' })}
              <View style={styles.drawerDivider} />

              <Text style={styles.drawerSectionLabel}>FORMAT 1.1</Text>
              {[
                { icon: 'school-outline' as const, label: 'PUC Format 1.1', route: '/form-engine?formType=pucFormat11' },
                { icon: 'briefcase-outline' as const, label: 'Professional Format 1.1', route: '/form-engine?formType=professionalFormat11' },
              ].map((item) => renderNavItem(item))}
              <View style={styles.drawerDivider} />

              <Text style={styles.drawerSectionLabel}>RENEWAL FORMS</Text>
              {[
                { ...DASHBOARD_MENU_ITEMS.renewalPuc, icon: 'refresh-outline' as const },
                { ...DASHBOARD_MENU_ITEMS.renewalProfessional, icon: 'refresh-outline' as const },
                { ...DASHBOARD_MENU_ITEMS.renewalPayana, icon: 'refresh-outline' as const },
              ].map((item) => renderNavItem(item, colors.success))}
              <View style={styles.drawerDivider} />

              <Text style={styles.drawerSectionLabel}>ASSIGN VOLUNTEERS</Text>
              {[
                { label: 'PUC', route: '/volunteer-assignment/puc', icon: 'school-outline' as const },
                { label: 'Payana', route: '/volunteer-assignment/payana', icon: 'bicycle-outline' as const },
                { label: 'Professional', route: '/volunteer-assignment/professional', icon: 'briefcase-outline' as const },
                { label: 'Semi Professional', route: '/volunteer-assignment/semi-professional', icon: 'book-outline' as const },
              ].map((item) => renderNavItem(item))}
              <View style={styles.drawerDivider} />

              <Text style={styles.drawerSectionLabel}>ASSIGN BRANCH EXECUTIVES</Text>
              {renderNavItem({ icon: 'map-outline', label: 'District Mapping', route: '/admin/district-mapping' })}
              <View style={styles.drawerDivider} />
            </>
          )}

          {!isVolunteer && !isBranchExecutive && (
            <>
              <Text style={styles.drawerSectionLabel}>VOLUNTEER ASSIGNMENT</Text>
              {[
                { label: 'PUC', route: '/volunteer-assignment/puc', icon: 'school-outline' as const },
                { label: 'Payana', route: '/volunteer-assignment/payana', icon: 'bicycle-outline' as const },
                { label: 'Professional', route: '/volunteer-assignment/professional', icon: 'briefcase-outline' as const },
                { label: 'Semi Professional', route: '/volunteer-assignment/semi-professional', icon: 'book-outline' as const },
              ].map((item) => renderNavItem(item))}
              <View style={styles.drawerDivider} />

              {canAssignVolunteers(user?.Role) && (
                <>
                  <Text style={styles.drawerSectionLabel}>ASSIGN BRANCH EXECUTIVES</Text>
                  {renderNavItem({ icon: 'map-outline', label: 'District Mapping', route: '/admin/district-mapping' })}
                  <View style={styles.drawerDivider} />
                </>
              )}

              <Text style={styles.drawerSectionLabel}>{DASHBOARD_MENU_SECTIONS.renewals.toUpperCase()}</Text>
              {[
                { ...DASHBOARD_MENU_ITEMS.renewalPuc, icon: 'refresh-outline' as const },
                { ...DASHBOARD_MENU_ITEMS.renewalProfessional, icon: 'refresh-outline' as const },
                { ...DASHBOARD_MENU_ITEMS.renewalPayana, icon: 'refresh-outline' as const },
              ].map((item) => renderNavItem(item, colors.success))}
              <View style={styles.drawerDivider} />
            </>
          )}

          <TouchableOpacity
            style={styles.drawerItem}
            onPress={() => onNavigate('/diagnostics')}
            activeOpacity={0.7}
          >
            <Ionicons name="bug-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.drawerItemLabel}>Diagnostics</Text>
          </TouchableOpacity>
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.drawerFooter}>
          <TouchableOpacity
            style={styles.drawerItem}
            onPress={() => confirmLogout(onLogout)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Logout"
          >
            <Ionicons name="log-out-outline" size={20} color={colors.error} />
            <Text style={[styles.drawerItemLabel, { color: colors.error }]}>Logout</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}

/**
 * Manages drawer animation state, navigation, logout, and optional notification badge sync.
 */
export function useDashboardDrawer(options?: {
  dashboard?: DashboardResponseDto | null;
  fetchNotifications?: boolean;
}) {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user = useAuthStore((s) => s.user);

  const [open, setOpen] = useState(false);
  const [slideAnim] = useState(() => new Animated.Value(-DRAWER_WIDTH));
  const [backdropAnim] = useState(() => new Animated.Value(0));

  const shouldFetch = Boolean(options?.fetchNotifications && options?.dashboard === undefined && isLoggedIn);
  const dashboardVariant = canManageUsers(user?.Role) ? 'pdashboard' : 'standard';
  const notificationsQuery = useDashboardQuery(dashboardVariant, {
    enabled: shouldFetch,
    redirectOnSessionError: false,
  });

  const openDrawer = useCallback(() => {
    setOpen(true);
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
  }, [slideAnim, backdropAnim]);

  const closeDrawer = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -DRAWER_WIDTH,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start(() => setOpen(false));
  }, [slideAnim, backdropAnim]);

  const handleNavigate = useCallback(
    (route: string) => {
      closeDrawer();
      setTimeout(() => (router.push as any)(route), 260);
    },
    [closeDrawer, router]
  );

  const handleLogout = useCallback(() => {
    closeDrawer();
    setTimeout(() => {
      logout();
      router.replace('/');
    }, 260);
  }, [closeDrawer, logout, router]);

  const resolvedDashboard = options?.dashboard ?? notificationsQuery.data ?? null;

  return {
    open,
    slideAnim,
    backdropAnim,
    openDrawer,
    closeDrawer,
    handleNavigate,
    handleLogout,
    dashboard: resolvedDashboard,
    totalPending: getRoleNotificationTotal(resolvedDashboard, user?.Role),
  };
}

const styles = StyleSheet.create(
  withInterFontStyles({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: colors.card,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 4, height: 0 },
        shadowOpacity: 0.18,
        shadowRadius: 16,
      },
      android: { elevation: 16 },
    }),
  },
  drawerHeader: {
    backgroundColor: colors.primary,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  drawerAvatar: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    flexShrink: 0,
  },
  drawerAvatarText: {
    fontSize: typography.h3,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  drawerIdentity: {
    flex: 1,
    minWidth: 0,
  },
  drawerName: {
    fontSize: platform.normalize.fontSize.h3,
    lineHeight: platform.normalize.lineHeight.h3,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  drawerMeta: {
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 2,
  },
  drawerNav: {
    flex: 1,
    paddingTop: spacing.sm,
  },
  drawerSectionLabel: {
    fontSize: typography.micro,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    gap: spacing.md,
    minHeight: 48,
  },
  drawerItemLabel: {
    flex: 1,
    fontSize: typography.body,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  drawerBadge: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    minWidth: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  drawerBadgeText: {
    color: '#FFFFFF',
    fontSize: typography.micro,
    fontWeight: '700',
  },
  drawerDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
  },
  drawerFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
}));
