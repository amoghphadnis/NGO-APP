import '@/utils/polyfillFormData';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppUpdateGate from '@/components/AppUpdateGate';
import { useAuthStore } from '@/store/useAuthStore';
import { useInterFonts } from '@/theme/interFont';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

export default function RootLayout() {
  useInterFonts();
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <>
          <AnimatedSplashOverlay />
          <AppUpdateGate />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="form-selection" />
            <Stack.Screen name="form-engine" />
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
            <Stack.Screen name="forgot-password" />
            <Stack.Screen name="reset-password" />
            <Stack.Screen name="dashboard" />
            <Stack.Screen name="pdashboard" />
            <Stack.Screen name="my-applications" />
            <Stack.Screen name="help" />
            <Stack.Screen name="diagnostics" />
            <Stack.Screen name="legal/terms" />
            <Stack.Screen name="legal/privacy" />
          </Stack>
        </>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
