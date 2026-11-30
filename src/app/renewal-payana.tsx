import RequireAuthentication from '@/components/auth/RequireAuthentication';
import FormRenderer from '@/components/FormRenderer';
import { useRouter } from 'expo-router';

export default function RenewalPayanaScreen() {
  const router = useRouter();

  return (
    <RequireAuthentication>
      <FormRenderer
        navigation={{
          goBack: () => router.back(),
        }}
        route={{
          params: { formType: 'renewalPayana' },
        }}
      />
    </RequireAuthentication>
  );
}
