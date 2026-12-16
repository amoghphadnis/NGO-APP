/**
 * Admin Student Tracking API
 *
 * Route prefix: /api/student-tracking — all endpoints require Bearer JWT.
 *
 * Endpoints:
 *   GET /student-tracking/overview
 *   GET /student-tracking/puc
 *   GET /student-tracking/professional
 *   GET /student-tracking/semi-professional
 *   GET /student-tracking/payana
 *   GET /student-tracking/format1-puc
 *   GET /student-tracking/format1-professional
 *   GET /student-tracking/renewal-puc
 *   GET /student-tracking/renewal-professional
 *   GET /student-tracking/renewal-payana
 */

import api from '../client';

const BASE_URL = '/student-tracking';

export type StudentTrackingCategory =
  | 'puc'
  | 'professional'
  | 'semi-professional'
  | 'payana'
  | 'format1-puc'
  | 'format1-professional'
  | 'renewal-puc'
  | 'renewal-professional'
  | 'renewal-payana';

export interface TrackingCategoryOption {
  key: StudentTrackingCategory;
  label: string;
  group: 'Student Applications' | 'Format 1 Applications' | 'Renewal Forms';
}

export const STUDENT_TRACKING_CATEGORIES: readonly TrackingCategoryOption[] = [
  { key: 'puc', label: 'PUC Students', group: 'Student Applications' },
  { key: 'professional', label: 'Professional', group: 'Student Applications' },
  { key: 'semi-professional', label: 'Semi-Professional', group: 'Student Applications' },
  { key: 'payana', label: 'Payana', group: 'Student Applications' },
  { key: 'format1-puc', label: 'Format 1-1 PUC', group: 'Format 1 Applications' },
  { key: 'format1-professional', label: 'Format 1-1 Professional', group: 'Format 1 Applications' },
  { key: 'renewal-puc', label: 'Renewal PUC', group: 'Renewal Forms' },
  { key: 'renewal-professional', label: 'Renewal Professional', group: 'Renewal Forms' },
  { key: 'renewal-payana', label: 'Renewal Payana', group: 'Renewal Forms' },
] as const;

export interface TrackedStudentRow {
  id: string;
  studentName: string;
  district: string;
  remark: string;
  approvalStatus: string;
}

export type StudentTrackingOverviewCounts = Partial<Record<StudentTrackingCategory, number>>;

const OVERVIEW_KEY_ALIASES: Record<string, StudentTrackingCategory> = {
  puc: 'puc',
  pucstudents: 'puc',
  professional: 'professional',
  semiprofessional: 'semi-professional',
  'semi-professional': 'semi-professional',
  payana: 'payana',
  format1puc: 'format1-puc',
  'format1-puc': 'format1-puc',
  format11puc: 'format1-puc',
  'format1-1-puc': 'format1-puc',
  format1professional: 'format1-professional',
  'format1-professional': 'format1-professional',
  format11professional: 'format1-professional',
  'format1-1-professional': 'format1-professional',
  renewalpuc: 'renewal-puc',
  'renewal-puc': 'renewal-puc',
  renewalprofessional: 'renewal-professional',
  'renewal-professional': 'renewal-professional',
  renewalpayana: 'renewal-payana',
  'renewal-payana': 'renewal-payana',
};

function resolveOverviewCategory(rawKey: string): StudentTrackingCategory | undefined {
  const compact = rawKey.trim().toLowerCase().replace(/[\s_]+/g, '');
  const hyphenated = rawKey.trim().toLowerCase().replace(/[\s_]+/g, '-');
  return OVERVIEW_KEY_ALIASES[hyphenated] ?? OVERVIEW_KEY_ALIASES[compact];
}

/** Normalize overview responses across array or object-map shapes. */
export function normalizeOverviewCounts(raw: any): StudentTrackingOverviewCounts {
  const counts: StudentTrackingOverviewCounts = {};
  const payload = raw?.data ?? raw?.overview ?? raw?.categories ?? raw;
  if (!payload || typeof payload !== 'object') return counts;

  if (Array.isArray(payload)) {
    for (const item of payload) {
      if (!item || typeof item !== 'object') continue;
      const keyStr = String(
        item.key ?? item.Key ?? item.category ?? item.Category ?? item.slug ?? item.Slug ?? item.name ?? item.Name ?? ''
      );
      const cat = resolveOverviewCategory(keyStr);
      const val = Number(item.count ?? item.Count ?? item.total ?? item.Total);
      if (cat && Number.isFinite(val)) {
        counts[cat] = val;
      }
    }
    return counts;
  }

  for (const [k, v] of Object.entries(payload)) {
    const cat = resolveOverviewCategory(k);
    if (!cat) continue;
    if (typeof v === 'number' && Number.isFinite(v)) {
      counts[cat] = v;
    } else if (v && typeof v === 'object') {
      const nested = Number((v as any).count ?? (v as any).Count ?? (v as any).total ?? (v as any).Total);
      if (Number.isFinite(nested)) {
        counts[cat] = nested;
      }
    }
  }
  return counts;
}

/** Normalize a student tracking row across PascalCase/camelCase API shapes. */
export function normalizeTrackedStudent(raw: any, index: number): TrackedStudentRow {
  const idRaw =
    raw?.Id ??
    raw?.id ??
    raw?.ApplicationID ??
    raw?.ApplicationId ??
    raw?.applicationId ??
    raw?.StudentID ??
    raw?.StudentId ??
    raw?.studentId ??
    raw?.StudentFormat1ID ??
    raw?.PRId ??
    raw?.RenewalId ??
    raw?.PayanaRenewalId ??
    index;

  const nameRaw =
    raw?.StudentName ??
    raw?.studentName ??
    raw?.ApplicantName ??
    raw?.applicantName ??
    raw?.Name ??
    raw?.name ??
    '';

  const districtRaw =
    raw?.OtherDistrict ||
    raw?.otherDistrict ||
    raw?.DistrictName ||
    raw?.districtName ||
    raw?.District ||
    raw?.district ||
    '';

  const remarkRaw =
    raw?.Remark ??
    raw?.remark ??
    raw?.Remarks ??
    raw?.remarks ??
    '';

  const statusRaw =
    raw?.ApprovalStatus ??
    raw?.approvalStatus ??
    raw?.ApproveStatus ??
    raw?.approveStatus ??
    raw?.Status ??
    raw?.status ??
    '';

  const studentName = String(nameRaw).trim() || 'Unknown';
  const district = String(districtRaw).trim() || '—';
  const remark = String(remarkRaw).trim() || 'No remarks available';
  const approvalStatus = String(statusRaw).trim() || 'Pending';

  return {
    id: `${idRaw}-${index}`,
    studentName,
    district,
    remark,
    approvalStatus,
  };
}

export async function getStudentTrackingOverview(): Promise<StudentTrackingOverviewCounts> {
  const res = await api.get(`${BASE_URL}/overview`);
  return normalizeOverviewCounts(res.data);
}

export async function getTrackedStudents(
  category: StudentTrackingCategory
): Promise<TrackedStudentRow[]> {
  const res = await api.get(`${BASE_URL}/${category}`);
  const raw = res.data;
  const rows: any[] = Array.isArray(raw)
    ? raw
    : raw?.data || raw?.students || raw?.rows || [];
  return rows.map((row, index) => normalizeTrackedStudent(row, index));
}

export const studentTrackingApi = {
  getOverview: getStudentTrackingOverview,
  getCategoryStudents: getTrackedStudents,
  queryKeys: {
    all: ['studentTracking'] as const,
    overview: () => ['studentTracking', 'overview'] as const,
    category: (cat: StudentTrackingCategory) => ['studentTracking', 'category', cat] as const,
  },
};
