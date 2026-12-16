import '@/utils/polyfillFormData';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useEffect } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppUpdateGate from '@/components/common/AppUpdateGate';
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
  const [fontsLoaded, fontError] = useInterFonts();
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const fontsReady = fontsLoaded || Boolean(fontError);

  return (
    <QueryClientProvider client={queryClient}>
      <>
        <AnimatedSplashOverlay />
        {fontsReady && (
          <>
            <AppUpdateGate />
            <Stack screenOptions={{ headerShown: false }} />
          </>
        )}
      </>
    </QueryClientProvider>
  );
}
