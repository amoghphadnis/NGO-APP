import { router } from 'expo-router';

import { useAuthStore } from '@/store/useAuthStore';
import { isDistrictScopedRole } from '@/utils/roleUtils';

/**
 * Resolves the target dashboard route for a given user role.
 */
export function getDashboardRoute(role?: string): '/dashboard' | '/pdashboard' {
  if (role && isDistrictScopedRole(role)) {
    return '/dashboard';
  }
  return role ? '/pdashboard' : '/dashboard';
}

/**
 * Navigate an authenticated user to the appropriate dashboard based on role.
 *
 * - Volunteer / Branch Executives → /dashboard
 * - Program Manager / Admin / Admin(CEO) / other staff → /pdashboard
 * - Fallback → /dashboard
 */
export function navigateToDashboard(
  role?: string,
  mode: 'push' | 'replace' = 'replace'
): void {
  const route = getDashboardRoute(role);
  if (mode === 'push') {
    router.push(route as any);
  } else {
    router.replace(route as any);
  }
}

/**
 * Navigates directly to the public landing page (`/`), clearing intermediate
 * stack entries so pressing Back from a dashboard never returns to auth screens.
 */
export function navigateToLanding(): void {
  if (typeof router.canDismiss === 'function' && router.canDismiss()) {
    router.dismissAll();
  }
  router.replace('/' as any);
}

/**
 * Safely navigates back if there is a history stack; otherwise replaces with a fallback route.
 * Prevents "The action 'GO_BACK' was not handled by any navigator" error on direct/refreshed visits.
 */
export function safeGoBack(fallbackRoute?: string): void {
  if (router.canGoBack()) {
    router.back();
  } else {
    const target =
      fallbackRoute ?? getDashboardRoute(useAuthStore.getState().user?.Role);
    router.replace(target as any);
  }
}

/**
 * Navigates out of a form after cancellation: sends authenticated users to
 * their role dashboard and public users back to the form selection screen.
 */
export function exitFormToDashboard(): void {
  const { isLoggedIn, user } = useAuthStore.getState();
  if (isLoggedIn) {
    navigateToDashboard(user?.Role);
  } else {
    router.replace('/form-selection');
  }
}
