import RequireAuthentication from '@/components/auth/RequireAuthentication';
import FormRenderer from '@/components/form/FormRenderer';
import { useRouter } from 'expo-router';

export default function RenewalProfessionalScreen() {
  const router = useRouter();

  return (
    <RequireAuthentication>
      <FormRenderer
        navigation={{
          goBack: () => router.back(),
        }}
        route={{
          params: { formType: 'renewalProfessional' },
        }}
      />
    </RequireAuthentication>
  );
}
