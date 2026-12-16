/**
 * Semi Professional Student Approval API
 *
 * Controller: VP_SemiProfessionalStudentApprovalGridApiController
 * Base Route: /api/semi-professional-student-approval
 *
 * Endpoints (7):
 *   1. GET  /api/semi-professional-student-approval/list
 *   2. POST /api/semi-professional-student-approval/approve/{id}?remarks=...
 *   3. POST /api/semi-professional-student-approval/reject/{id}?remarks=...
 *   4. POST /api/semi-professional-student-approval/delete/{id}
 *   5. GET  /api/semi-professional-student-approval/import-grid
 *   6. POST /api/semi-professional-student-approval/import/approve/{id}?remarks=...
 *   7. POST /api/semi-professional-student-approval/import/reject/{id}?remarks=...
 *
 * All endpoints require JWT authentication.
 */

import {
  ApprovalListResponse,
  ApprovalMutationResponse,
  ApprovalStudent,
  RawSemiProfessionalApprovalStudent,
  RawSemiProfessionalImportedStudent,
} from '@/types/approval';
import api from '../client';

const BASE_URL = '/semi-professional-student-approval';

function unwrapArray<T = RawSemiProfessionalApprovalStudent>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate = obj.data ?? obj.Data ?? obj.items ?? obj.Items;
    if (Array.isArray(candidate)) return candidate as T[];
  }
  return [];
}

function assertMutationSuccess(payload: unknown, fallbackMessage: string): ApprovalMutationResponse {
  const data = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
  const success = Boolean(data.success ?? data.Success ?? true);
  const message = String(data.message ?? data.Message ?? fallbackMessage);
  if (!success) {
    throw new Error(message || fallbackMessage);
  }
  return {
    ...data,
    success,
    message,
  };
}

function buildRemarksQuery(remark?: string): string {
  const queryParams = new URLSearchParams();
  if (remark) {
    queryParams.append('remarks', remark);
  }
  const qs = queryParams.toString();
  return qs ? `?${qs}` : '';
}

function mapToApprovalStudent(raw: RawSemiProfessionalApprovalStudent): ApprovalStudent {
  return {
    id: raw.ApplicationID,
    studentName: raw.StudentName || 'Unknown',
    email: raw.Email,
    contactNumber: raw.ContactNumber,
    district: raw.OtherDistrict || raw.DistrictName,
    approvalStatus: raw.ApproveStatus,
    remark: raw.Remark,
    infoRows: [
      { label: 'District', value: raw.OtherDistrict || raw.DistrictName },
      { label: 'Course', value: raw.CourseApplying },
      { label: 'Stream', value: raw.CourseStream },
      { label: 'PU %', value: raw.PUPercentage?.toString() ?? null },
      { label: 'CET Rank', value: raw.CETRank },
      { label: 'PT Rank', value: raw.PTRank },
      { label: 'Family Income', value: raw.FamilyIncome?.toString() ?? null },
      { label: 'Contact', value: raw.ContactNumber },
    ],
  };
}

export async function getSemiProfessionalApprovalList(): Promise<ApprovalStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  const body = response.data as ApprovalListResponse<RawSemiProfessionalApprovalStudent>;
  return (body.data || []).map(mapToApprovalStudent);
}

/**
 * 1. Fetch full Semi Professional student records (all columns + document paths).
 * GET /api/semi-professional-student-approval/list
 */
export async function getSemiProfessionalFullList(): Promise<RawSemiProfessionalApprovalStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  return unwrapArray<RawSemiProfessionalApprovalStudent>(response.data);
}

/**
 * 2. Approve a Semi Professional student application.
 * POST /api/semi-professional-student-approval/approve/{id}?remarks=...
 */
export async function approveSemiProfessionalStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const url = `${BASE_URL}/approve/${id}${buildRemarksQuery(remark)}`;
  const response = await api.post(url);
  return assertMutationSuccess(response.data, 'Student approved successfully.');
}

/**
 * 3. Reject a Semi Professional student application.
 * POST /api/semi-professional-student-approval/reject/{id}?remarks=...
 */
export async function rejectSemiProfessionalStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const url = `${BASE_URL}/reject/${id}${buildRemarksQuery(remark)}`;
  const response = await api.post(url);
  return assertMutationSuccess(response.data, 'Student rejected successfully.');
}

/**
 * 4. Soft-delete a Semi Professional student application (Status = 0).
 * POST /api/semi-professional-student-approval/delete/{id}
 */
export async function deleteSemiProfessionalStudent(id: number): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/delete/${id}`);
  return assertMutationSuccess(response.data, 'Student deleted successfully.');
}

/**
 * 5. Fetch imported Semi Professional student grid rows (GoogleSheet_SemiProfessional).
 * GET /api/semi-professional-student-approval/import-grid
 */
export async function getImportedSemiProfessionalList(): Promise<RawSemiProfessionalImportedStudent[]> {
  const response = await api.get(`${BASE_URL}/import-grid`);
  return unwrapArray<RawSemiProfessionalImportedStudent>(response.data);
}

/**
 * 6. Approve an imported Semi Professional student row.
 * POST /api/semi-professional-student-approval/import/approve/{id}?remarks=...
 */
export async function approveImportedSemiProfessionalStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const url = `${BASE_URL}/import/approve/${id}${buildRemarksQuery(remark)}`;
  const response = await api.post(url);
  return assertMutationSuccess(response.data, 'Imported student approved successfully.');
}

/**
 * 7. Reject an imported Semi Professional student row.
 * POST /api/semi-professional-student-approval/import/reject/{id}?remarks=...
 */
export async function rejectImportedSemiProfessionalStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const url = `${BASE_URL}/import/reject/${id}${buildRemarksQuery(remark)}`;
  const response = await api.post(url);
  return assertMutationSuccess(response.data, 'Imported student rejected successfully.');
}

export const semiProfessionalApprovalApi = {
  getList: getSemiProfessionalApprovalList,
  getFullList: getSemiProfessionalFullList,
  approve: approveSemiProfessionalStudent,
  reject: rejectSemiProfessionalStudent,
  delete: deleteSemiProfessionalStudent,
  getImportedList: getImportedSemiProfessionalList,
  approveImported: approveImportedSemiProfessionalStudent,
  rejectImported: rejectImportedSemiProfessionalStudent,

  queryKeys: {
    list: ['semiProfessionalApproval', 'list'] as const,
    fullList: ['semiProfessionalApproval', 'fullList'] as const,
    importedList: ['semiProfessionalApproval', 'importedList'] as const,
  },
};
