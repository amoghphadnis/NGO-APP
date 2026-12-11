import RequireAuthentication from '@/components/auth/RequireAuthentication';
import Format11ProfessionalApprovalScreen from '@/screens/approval/Format11ProfessionalApprovalScreen';

export default function ApprovalFormat11ProfessionalScreen() {
  return (
    <RequireAuthentication>
      <Format11ProfessionalApprovalScreen />
    </RequireAuthentication>
  );
}
