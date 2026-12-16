/**
 * Volunteer Assignment — Payana
 * Route: /volunteer-assignment/payana
 */

import { payanaVolunteerAssignmentApi } from '@/api/admin/volunteerAssignmentApi';
import VolunteerAssignmentScreen from '@/screens/volunteer/VolunteerAssignmentScreen';

export default function VolunteerAssignmentPayanaScreen() {
  return (
    <VolunteerAssignmentScreen
      program="payana"
      api={payanaVolunteerAssignmentApi}
    />
  );
}
