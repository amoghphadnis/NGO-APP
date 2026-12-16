/**
 * Professional Student Approval API (New)
 *
 * Controller: VP_NewProfessinalApprovalGridAPIController
 * Base Route: /api/new-professional-approval
 *
 * Endpoints (8):
 *   1. GET    /api/new-professional-approval/list
 *   2. POST   /api/new-professional-approval/approve/{id}           (body: { Remark })
 *   3. POST   /api/new-professional-approval/reject/{id}            (body: { Remark })
 *   4. DELETE /api/new-professional-approval/delete/{id}
 *   5. POST   /api/new-professional-approval/import                 (multipart form-data: File)
 *   6. GET    /api/new-professional-approval/imported/list
 *   7. POST   /api/new-professional-approval/imported/approve/{id}  (body: { Remark })
 *   8. POST   /api/new-professional-approval/imported/reject/{id}   (body: { Remark })
 *
 * All endpoints require JWT authentication.
 */

import { appendFileToFormData } from '@/submission/attachFiles';
import { UploadableFile } from '@/types/api';
import {
  ApprovalListResponse,
  ApprovalMutationResponse,
  ApprovalStudent,
  RawProfessionalApprovalStudent,
} from '@/types/approval';
import api from '../client';

const BASE_URL = '/new-professional-approval';

function unwrapArray(payload: unknown): RawProfessionalApprovalStudent[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate = obj.data ?? obj.Data ?? obj.items ?? obj.Items;
    if (Array.isArray(candidate)) return candidate as RawProfessionalApprovalStudent[];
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

function mapToApprovalStudent(raw: RawProfessionalApprovalStudent): ApprovalStudent {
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
      { label: 'NEET Rank', value: raw.NEETRank },
      { label: 'Family Income', value: raw.FamilyIncome?.toString() ?? null },
      { label: 'Contact', value: raw.ContactNumber },
    ],
  };
}

export async function getProfessionalApprovalList(): Promise<ApprovalStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  const body = response.data as ApprovalListResponse<RawProfessionalApprovalStudent>;
  return (body.data || []).map(mapToApprovalStudent);
}

/**
 * 1. Fetch full New Professional student records (all columns + document paths).
 * GET /api/new-professional-approval/list
 */
export async function getProfessionalFullList(): Promise<RawProfessionalApprovalStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  return unwrapArray(response.data);
}

/**
 * 2. Approve a New Professional student application.
 * POST /api/new-professional-approval/approve/{id}
 */
export async function approveProfessionalStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/approve/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Professional student approved successfully.');
}

/**
 * 3. Reject a New Professional student application.
 * POST /api/new-professional-approval/reject/{id}
 */
export async function rejectProfessionalStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/reject/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Professional student rejected successfully.');
}

/**
 * 4. Soft-delete a New Professional student application.
 * DELETE /api/new-professional-approval/delete/{id}
 */
export async function deleteProfessionalStudent(id: number): Promise<ApprovalMutationResponse> {
  const response = await api.delete(`${BASE_URL}/delete/${id}`);
  return assertMutationSuccess(response.data, 'Professional student deleted successfully.');
}

/**
 * 5. Import New Professional students from an Excel (.xlsx) file.
 * POST /api/new-professional-approval/import (multipart/form-data, key: "File")
 */
export async function importProfessionalExcel(
  file: UploadableFile & { webFile?: Blob }
): Promise<ApprovalMutationResponse> {
  const formData = new FormData();
  appendFileToFormData(formData, 'File', file);
  const response = await api.post(`${BASE_URL}/import`, formData);
  return assertMutationSuccess(response.data, 'Excel imported successfully.');
}

/**
 * 6. Fetch imported New Professional student grid rows.
 * GET /api/new-professional-approval/imported/list
 */
export async function getImportedProfessionalList(): Promise<RawProfessionalApprovalStudent[]> {
  const response = await api.get(`${BASE_URL}/imported/list`);
  return unwrapArray(response.data);
}

/**
 * 7. Approve an imported New Professional student row.
 * POST /api/new-professional-approval/imported/approve/{id}
 */
export async function approveImportedProfessionalStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/imported/approve/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Imported student approved successfully.');
}

/**
 * 8. Reject an imported New Professional student row.
 * POST /api/new-professional-approval/imported/reject/{id}
 */
export async function rejectImportedProfessionalStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/imported/reject/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Imported student rejected successfully.');
}

export const professionalApprovalApi = {
  getList: getProfessionalApprovalList,
  getFullList: getProfessionalFullList,
  approve: approveProfessionalStudent,
  reject: rejectProfessionalStudent,
  delete: deleteProfessionalStudent,
  importExcel: importProfessionalExcel,
  getImportedList: getImportedProfessionalList,
  approveImported: approveImportedProfessionalStudent,
  rejectImported: rejectImportedProfessionalStudent,

  queryKeys: {
    list: ['professionalApproval', 'list'] as const,
    fullList: ['professionalApproval', 'fullList'] as const,
    importedList: ['professionalApproval', 'importedList'] as const,
  },
};
