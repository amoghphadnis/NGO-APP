import RequireAuthentication from '@/components/auth/RequireAuthentication';
import RenewalPayanaApprovalScreen from '@/screens/approval/RenewalPayanaApprovalScreen';

export default function RenewalPayanaApprovalRoute() {
  return (
    <RequireAuthentication>
      <RenewalPayanaApprovalScreen />
    </RequireAuthentication>
  );
}
