import RequireAuthentication from '@/components/auth/RequireAuthentication';
import FormRenderer from '@/components/form/FormRenderer';
import { useRouter } from 'expo-router';

export default function RenewalPUCScreen() {
  const router = useRouter();

  return (
    <RequireAuthentication>
      <FormRenderer
        navigation={{
          goBack: () => router.back(),
        }}
        route={{
          params: { formType: 'renewalPuc' },
        }}
      />
    </RequireAuthentication>
  );
}
