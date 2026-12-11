import RequireAuthentication from '@/components/auth/RequireAuthentication';
import Format11PucApprovalScreen from '@/screens/approval/Format11PucApprovalScreen';

export default function ApprovalFormat11PucScreen() {
  return (
    <RequireAuthentication>
      <Format11PucApprovalScreen />
    </RequireAuthentication>
  );
}
