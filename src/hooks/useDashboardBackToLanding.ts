import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

import { navigateToLanding } from '@/utils/navigateToDashboard';

/**
 * Ensures both the top-bar back button and the Android hardware back button
 * on dashboard screens navigate to the public landing page rather than returning
 * to a previously visited login/auth screen.
 */
export function useDashboardBackToLanding() {
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        navigateToLanding();
        return true;
      });
      return () => subscription.remove();
    }, [])
  );

  return navigateToLanding;
}
