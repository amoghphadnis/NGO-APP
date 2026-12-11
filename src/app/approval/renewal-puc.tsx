import RequireAuthentication from '@/components/auth/RequireAuthentication';
import RenewalPucApprovalScreen from '@/screens/approval/RenewalPucApprovalScreen';

export default function RenewalPucApprovalRoute() {
  return (
    <RequireAuthentication>
      <RenewalPucApprovalScreen />
    </RequireAuthentication>
  );
}
