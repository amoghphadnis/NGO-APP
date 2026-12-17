import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import BrandLogo from '@/components/common/BrandLogo';
import { useDashboardQuery } from '@/hooks/api/useDashboardQuery';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { getDashboardRoute, safeGoBack } from '@/utils/navigateToDashboard';
import { getRoleNotificationTotal } from '@/utils/notificationItems';
import { canManageUsers } from '@/utils/roleUtils';

interface AppTopBarProps {
  /** 'menu' shows the drawer icon (dashboards); 'back' shows a back arrow. Default 'back'. */
  variant?: 'menu' | 'back';
  /** Show a back arrow alongside the menu icon when `variant` is `'menu'`. */
  showBack?: boolean;
  onMenuPress?: () => void;
  /** Override the default back behavior (`safeGoBack('/pdashboard')` or `safeGoBack('/')` when paired with `menu`). */
  onBackPress?: () => void;
  /** Hide the notifications bell (e.g. inside form flows). */
  hideBell?: boolean;
  /** Notification badge count — shown only when > 0. */
  badgeCount?: number;
}

export default function AppTopBar({
  variant = 'back',
  showBack = false,
  onMenuPress,
  onBackPress,
  hideBell = false,
  badgeCount,
}: AppTopBarProps) {
  const router = useRouter();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user = useAuthStore((s) => s.user);
  const shouldFetchNotifications = !hideBell && badgeCount === undefined && isLoggedIn;
  const dashboardVariant = canManageUsers(user?.Role) ? 'pdashboard' : 'standard';
  const notificationsQuery = useDashboardQuery(dashboardVariant, {
    enabled: shouldFetchNotifications,
    redirectOnSessionError: false,
  });
  const resolvedBadgeCount =
    badgeCount ??
    (shouldFetchNotifications
      ? getRoleNotificationTotal(notificationsQuery.data, user?.Role)
      : 0);

  const handleBack =
    onBackPress ??
    (() => safeGoBack(variant === 'menu' ? '/' : getDashboardRoute(user?.Role)));

  return (
    <View style={styles.topBar}>
      {variant === 'menu' ? (
        <View style={styles.leftActions}>
          {showBack && (
            <TouchableOpacity
              style={styles.backActionButton}
              onPress={handleBack}
              activeOpacity={0.7}
              hitSlop={{ top: 4, bottom: 4, left: 6, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <View style={styles.backSquare}>
                <Ionicons name="arrow-back" size={22} color={colors.primary} />
              </View>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.menuActionButton,
              !showBack && styles.iconButtonLeft,
            ]}
            onPress={onMenuPress}
            activeOpacity={0.7}
            hitSlop={{ top: 4, bottom: 4, left: 2, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel="Open menu"
          >
            <Ionicons name="menu-outline" size={24} color="#FFFFFF" />
            <Text style={styles.menuLabel}>Menu</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.iconButton, styles.iconButtonLeft, styles.backOnlyButton]}
          onPress={handleBack}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <View style={styles.backSquare}>
            <Ionicons name="arrow-back" size={22} color={colors.primary} />
          </View>
        </TouchableOpacity>
      )}

      <View style={styles.brandContainer}>
        <BrandLogo size={34} onPrimary />
        <Text style={styles.brandName} numberOfLines={1}>
          Vidya Poshak
        </Text>
      </View>

      {!hideBell ? (
        <TouchableOpacity
          style={[styles.iconButton, styles.iconButtonRight]}
          onPress={() => (router.push as any)('/notifications')}
          activeOpacity={0.7}
          accessibilityLabel="Notifications"
        >
          <View style={styles.bellWrapper}>
            <Ionicons name="notifications-outline" size={24} color="#FFFFFF" />
            {resolvedBadgeCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {resolvedBadgeCount > 99 ? '99+' : String(resolvedBadgeCount)}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      ) : (
        <View style={[styles.iconButton, styles.iconButtonRight]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 52,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginRight: spacing.md,
  },
  backActionButton: {
    minWidth: 36,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backOnlyButton: {
    marginRight: spacing.sm,
  },
  backSquare: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuActionButton: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  menuLabel: {
    fontSize: typography.micro,
    lineHeight: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 1,
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButtonLeft: {
    alignItems: 'flex-start',
  },
  iconButtonRight: {
    alignItems: 'flex-end',
  },
  bellWrapper: {
    position: 'relative',
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minWidth: 0,
  },
  brandName: {
    fontSize: platform.normalize.fontSize.h3 - 2,
    lineHeight: platform.normalize.lineHeight.h3 - 2,
    color: '#FFFFFF',
    fontWeight: '700',
    flexShrink: 1,
    minWidth: 0,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -6,
    backgroundColor: colors.error,
    borderRadius: radius.full,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: typography.micro,
    fontWeight: '700',
  },
}));
