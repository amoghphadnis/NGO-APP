import { Ionicons } from '@expo/vector-icons';
import { VOLUNTEER_ASSIGNMENT_SOURCES, VolunteerAssignmentProgram } from '@/types/volunteerAssignment';

export const PROGRAM_META: Record<
  VolunteerAssignmentProgram,
  { title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  puc: {
    title: 'PUC — Volunteer Assignment',
    subtitle: 'House Visit Volunteer Assignment',
    icon: 'school-outline',
  },
  payana: {
    title: 'Payana — Volunteer Assignment',
    subtitle: 'House Visit Volunteer Assignment',
    icon: 'bicycle-outline',
  },
  professional: {
    title: 'Professional — Volunteer Assignment',
    subtitle: 'House Visit Volunteer Assignment',
    icon: 'briefcase-outline',
  },
  semiProfessional: {
    title: 'Semi Professional — Volunteer Assignment',
    subtitle: 'House Visit Volunteer Assignment',
    icon: 'book-outline',
  },
};

export type StatusFilter = 'all' | 'pending' | 'assigned' | 'visited';

export interface ToastState {
  type: 'success' | 'error';
  message: string;
}


export function resolveSource(
  rawSource?: string | null,
): (typeof VOLUNTEER_ASSIGNMENT_SOURCES)[number] {
  if (rawSource?.trim().toLowerCase() === 'google sheet') return 'Google Sheet';
  return 'New Student';
}
