import RequireAuthentication from '@/components/auth/RequireAuthentication';
import StudentTrackingScreen from '@/screens/admin/StudentTrackingScreen';

export default function AdminTrackStudentsRoute() {
  return (
    <RequireAuthentication>
      <StudentTrackingScreen />
    </RequireAuthentication>
  );
}
