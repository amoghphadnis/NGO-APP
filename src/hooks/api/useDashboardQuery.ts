import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { dashboardApi } from '@/api/dashboard/dashboardApi';
import { useAuthStore } from '@/store/useAuthStore';
import { DashboardError, DashboardErrorCode, DashboardResponseDto } from '@/types/dashboard';

export type DashboardVariant = 'standard' | 'pdashboard';

export const dashboardQueryKeys = {
  all: ['dashboard'] as const,
  variant: (variant: DashboardVariant) => ['dashboard', variant] as const,
};

/**
 * Shared TanStack Query hook for `/api/dashboard` and `/api/pdashboard`.
 * Prevents duplicate requests across dashboards, drawer badges, and notifications.
 */
export function useDashboardQuery(
  variant: DashboardVariant = 'standard',
  options?: { enabled?: boolean; redirectOnSessionError?: boolean }
) {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const enabled = options?.enabled ?? true;
  const redirectOnSessionError = options?.redirectOnSessionError ?? true;

  const query = useQuery<DashboardResponseDto, DashboardError | Error>({
    queryKey: dashboardQueryKeys.variant(variant),
    queryFn: () =>
      variant === 'pdashboard' ? dashboardApi.getPDashboard() : dashboardApi.getDashboard(),
    enabled,
    staleTime: 60 * 1000,
    retry: 0,
  });

  useEffect(() => {
    if (!redirectOnSessionError || !query.error) return;
    if (
      query.error instanceof DashboardError &&
      (query.error.code === DashboardErrorCode.SESSION_EXPIRED ||
        query.error.code === DashboardErrorCode.SESSION_INVALID)
    ) {
      logout();
      router.replace('/');
    }
  }, [query.error, redirectOnSessionError, logout, router]);

  const errorMessage = query.error
    ? query.error instanceof DashboardError
      ? query.error.message
      : 'Unable to load dashboard. Please try again.'
    : null;

  return {
    ...query,
    errorMessage,
  };
}
