import { Ionicons } from '@expo/vector-icons';

import { colors } from '@/theme/colors';
import { DashboardResponseDto } from '@/types/dashboard';
import { canViewApprovals } from '@/utils/roleUtils';

export interface NotificationItem {
  id: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  count: number;
  route: string;
  color: string;
}

/**
 * Builds the role-scoped notification items shown in NotificationsScreen
 * and summed for the header bell badgeCount so both always match 1:1.
 */
export function buildNotificationItems(
  data: DashboardResponseDto | null | undefined,
  role?: string
): NotificationItem[] {
  if (!data) return [];

  const isVolunteer = role?.trim().toLowerCase() === 'volunteer';
  const userCanViewApprovals = canViewApprovals(role);
  const items: NotificationItem[] = [];

  if (userCanViewApprovals) {
    items.push(
      {
        id: 'pendingPUC',
        icon: 'school-outline',
        title: 'Pending PUC Approvals',
        count: data.notifications?.pendingPUC ?? 0,
        route: '/approval/puc',
        color: colors.primary,
      },
      {
        id: 'pendingPayana',
        icon: 'bicycle-outline',
        title: 'Pending Payana Approvals',
        count: data.notifications?.pendingPayana ?? 0,
        route: '/approval/payana',
        color: colors.primary,
      },
      {
        id: 'pendingProfessional',
        icon: 'briefcase-outline',
        title: 'Pending Professional Approvals',
        count: data.notifications?.pendingProfessional ?? 0,
        route: '/approval/professional',
        color: colors.primary,
      },
      {
        id: 'pendingSemiProfessional',
        icon: 'book-outline',
        title: 'Pending Semi Professional Approvals',
        count: data.notifications?.pendingSemiProfessional ?? 0,
        route: '/approval/semi-professional',
        color: colors.primary,
      },
      {
        id: 'pendingFormat1_1PUC',
        icon: 'document-outline',
        title: 'Pending Format 1.1 PUC Approvals',
        count: data.notifications?.pendingFormat1_1PUC ?? 0,
        route: '/approval/format11-puc',
        color: colors.primary,
      },
      {
        id: 'pendingFormat1_1Professional',
        icon: 'document-outline',
        title: 'Pending Format 1.1 Professional Approvals',
        count: data.notifications?.pendingFormat1_1Professional ?? 0,
        route: '/approval/format11-professional',
        color: colors.primary,
      }
    );
  }

  if (userCanViewApprovals || isVolunteer) {
    items.push(
      {
        id: 'pendingHousePUC',
        icon: 'home-outline',
        title: 'Pending PUC House Visits',
        count: data.notifications?.pendingHousePUC ?? 0,
        route: userCanViewApprovals ? '/approval/house-visit/puc' : '/volunteer/puc',
        color: colors.warning,
      },
      {
        id: 'pendingHousePayana',
        icon: 'home-outline',
        title: 'Pending Payana House Visits',
        count: data.notifications?.pendingHousePayana ?? 0,
        route: userCanViewApprovals ? '/approval/house-visit/payana' : '/volunteer/payana',
        color: colors.warning,
      },
      {
        id: 'pendingHouseProfessional',
        icon: 'home-outline',
        title: 'Pending Professional House Visits',
        count: data.notifications?.pendingHouseProfessional ?? 0,
        route: userCanViewApprovals
          ? '/approval/house-visit/professional'
          : '/volunteer/professional',
        color: colors.warning,
      },
      {
        id: 'pendingHouseSemiProfessional',
        icon: 'home-outline',
        title: 'Pending Semi Professional House Visits',
        count: data.notifications?.pendingHouseSemiProfessional ?? 0,
        route: userCanViewApprovals
          ? '/approval/house-visit/semi-professional'
          : '/volunteer/semi-professional',
        color: colors.warning,
      }
    );
  }

  if (userCanViewApprovals) {
    items.push(
      {
        id: 'pendingPUCRenewal',
        icon: 'refresh-outline',
        title: 'Pending PUC Renewals',
        count: data.notifications?.pendingPUCRenewal ?? 0,
        route: '/approval/renewal-puc',
        color: colors.warning,
      },
      {
        id: 'pendingPayanaRenewal',
        icon: 'refresh-outline',
        title: 'Pending Payana Renewals',
        count: data.notifications?.pendingPayanaRenewal ?? 0,
        route: '/approval/renewal-payana',
        color: colors.warning,
      },
      {
        id: 'pendingProfessionalRenewal',
        icon: 'refresh-outline',
        title: 'Pending Professional Renewals',
        count: data.notifications?.pendingProfessionalRenewal ?? 0,
        route: '/approval/renewal-professional',
        color: colors.warning,
      }
    );
  }

  if (isVolunteer) {
    items.push(
      {
        id: 'pendingVisitPUC',
        icon: 'walk-outline',
        title: 'Pending Visit Assignments (PUC)',
        count: data.notifications?.pendingVisitPUC ?? 0,
        route: '/volunteer/puc',
        color: colors.error,
      },
      {
        id: 'pendingVisitPayana',
        icon: 'walk-outline',
        title: 'Pending Visit Assignments (Payana)',
        count: data.notifications?.pendingVisitPayana ?? 0,
        route: '/volunteer/payana',
        color: colors.error,
      },
      {
        id: 'pendingVisitProfessional',
        icon: 'walk-outline',
        title: 'Pending Visit Assignments (Professional)',
        count: data.notifications?.pendingVisitProfessional ?? 0,
        route: '/volunteer/professional',
        color: colors.error,
      },
      {
        id: 'pendingVisitSemiProfessional',
        icon: 'walk-outline',
        title: 'Pending Visit Assignments (Semi Professional)',
        count: data.notifications?.pendingVisitSemiProfessional ?? 0,
        route: '/volunteer/semi-professional',
        color: colors.error,
      }
    );
  }

  return items.filter((item) => item.count > 0);
}

export function getRoleNotificationTotal(
  data: DashboardResponseDto | null | undefined,
  role?: string
): number {
  return buildNotificationItems(data, role).reduce((sum, item) => sum + item.count, 0);
}
