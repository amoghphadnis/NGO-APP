import RequireAuthentication from '@/components/auth/RequireAuthentication';
import RenewalProfessionalApprovalScreen from '@/screens/approval/RenewalProfessionalApprovalScreen';

export default function RenewalProfessionalApprovalRoute() {
  return (
    <RequireAuthentication>
      <RenewalProfessionalApprovalScreen />
    </RequireAuthentication>
  );
}
