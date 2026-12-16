/**
 * Payana Student Approval API
 *
 * Controller: VP_PayanaStudentGridApiController
 * Contract: PAYANA STUDENT GRID API CONTRACT.md
 * Base Route: /api/payana-student-grid
 *
 * Endpoints (10):
 *   1. GET  /api/payana-student-grid/list                  -> Normal Payana students
 *   2. GET  /api/payana-student-grid/{id}                  -> Normal student by StudentID
 *   3. POST /api/payana-student-grid/approve/{id}          -> Approve normal student { Remark }
 *   4. POST /api/payana-student-grid/reject/{id}           -> Reject normal student { Remark }
 *   5. POST /api/payana-student-grid/delete/{id}           -> Soft delete normal student (Status = 0)
 *   6. GET  /api/payana-student-grid/imported/list         -> Imported Payana students
 *   7. GET  /api/payana-student-grid/imported/{id}         -> Imported student by ImportID
 *   8. POST /api/payana-student-grid/import                -> Import Excel (.xlsx)
 *   9. POST /api/payana-student-grid/imported/approve/{id} -> Approve imported student { Remark }
 *  10. POST /api/payana-student-grid/imported/reject/{id}  -> Reject imported student { Remark }
 *
 * All endpoints require JWT authentication.
 */

import { appendFileToFormData } from '@/submission/attachFiles';
import { UploadableFile } from '@/types/api';
import {
  ApprovalListResponse,
  ApprovalMutationResponse,
  ApprovalStudent,
  PayanaExcelImportResponse,
  RawPayanaApprovalStudent,
  RawPayanaImportedStudent,
} from '@/types/approval';
import api from '../client';

const BASE_URL = '/payana-student-grid';

function unwrapArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate = obj.data ?? obj.Data ?? obj.items ?? obj.Items;
    if (Array.isArray(candidate)) return candidate as T[];
  }
  return [];
}

function unwrapObject<T>(payload: unknown): T {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (obj.success === false || obj.Success === false) {
      throw new Error(String(obj.message ?? obj.Message ?? 'Request failed.'));
    }
    if (obj.data && typeof obj.data === 'object') return obj.data as T;
    if (obj.Data && typeof obj.Data === 'object') return obj.Data as T;
  }
  return payload as T;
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

function mapToApprovalStudent(raw: RawPayanaApprovalStudent): ApprovalStudent {
  return {
    id: raw.StudentID,
    studentName: raw.StudentName || 'Unknown',
    email: raw.Email,
    contactNumber: raw.ContactNumber,
    district: raw.OtherDistrict || raw.DistrictName,
    approvalStatus: raw.ApproveStatus,
    remark: raw.Remark,
    infoRows: [
      { label: 'District', value: raw.OtherDistrict || raw.DistrictName },
      { label: 'College', value: raw.CollegeName },
      { label: 'Course', value: raw.CourseSA },
      { label: 'Stream', value: raw.CourseStream },
      { label: 'Secured %', value: raw.SecuredPercentage?.toString() ?? null },
      { label: 'Annual Fees', value: raw.AnnualFees?.toString() ?? null },
      { label: 'Family Income', value: raw.FamilyIncome?.toString() ?? null },
      { label: 'Contact', value: raw.ContactNumber },
    ],
  };
}

export async function getPayanaApprovalList(): Promise<ApprovalStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  const body = response.data as ApprovalListResponse<RawPayanaApprovalStudent>;
  return (body.data || []).map(mapToApprovalStudent);
}

/**
 * 1. Fetch full normal Payana student records (all columns + document paths).
 * GET /api/payana-student-grid/list
 */
export async function getPayanaFullList(): Promise<RawPayanaApprovalStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  return unwrapArray<RawPayanaApprovalStudent>(response.data);
}

/**
 * 2. Fetch a single normal Payana student by StudentID.
 * GET /api/payana-student-grid/{id}
 */
export async function getPayanaStudentById(id: number): Promise<RawPayanaApprovalStudent> {
  const response = await api.get(`${BASE_URL}/${id}`);
  return unwrapObject<RawPayanaApprovalStudent>(response.data);
}

/**
 * 3. Approve a normal Payana student.
 * POST /api/payana-student-grid/approve/{id}
 */
export async function approvePayanaStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/approve/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Payana student approved successfully.');
}

/**
 * 4. Reject a normal Payana student.
 * POST /api/payana-student-grid/reject/{id}
 */
export async function rejectPayanaStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/reject/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Payana student rejected successfully.');
}

/**
 * 5. Soft-delete a normal Payana student (Status = 0).
 * POST /api/payana-student-grid/delete/{id}
 */
export async function deletePayanaStudent(id: number): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/delete/${id}`);
  return assertMutationSuccess(response.data, 'Payana student deleted successfully.');
}

/**
 * 6. Fetch imported Payana student records.
 * GET /api/payana-student-grid/imported/list
 */
export async function getImportedPayanaList(): Promise<RawPayanaImportedStudent[]> {
  const response = await api.get(`${BASE_URL}/imported/list`);
  return unwrapArray<RawPayanaImportedStudent>(response.data);
}

/**
 * 7. Fetch a single imported Payana student by ImportID.
 * GET /api/payana-student-grid/imported/{id}
 */
export async function getImportedPayanaById(id: number): Promise<RawPayanaImportedStudent> {
  const response = await api.get(`${BASE_URL}/imported/${id}`);
  return unwrapObject<RawPayanaImportedStudent>(response.data);
}

/**
 * 8. Import Payana students from an Excel (.xlsx) file.
 * POST /api/payana-student-grid/import (multipart/form-data)
 */
export async function importPayanaExcel(
  file: UploadableFile & { webFile?: Blob }
): Promise<PayanaExcelImportResponse> {
  const formData = new FormData();
  appendFileToFormData(formData, 'file', file);
  const response = await api.post(`${BASE_URL}/import`, formData);
  const data = (response.data && typeof response.data === 'object' ? response.data : {}) as Record<
    string,
    unknown
  >;
  const hasCounts = typeof data.insertedCount === 'number' || typeof data.failedCount === 'number';
  const success = Boolean(data.success ?? data.Success ?? true);
  const message = String(data.message ?? data.Message ?? 'Excel import completed.');
  if (!success && !hasCounts) {
    throw new Error(message || 'Excel import failed.');
  }
  return {
    ...data,
    success,
    message,
    insertedCount: typeof data.insertedCount === 'number' ? data.insertedCount : undefined,
    failedCount: typeof data.failedCount === 'number' ? data.failedCount : undefined,
    errors: Array.isArray(data.errors) ? (data.errors as string[]) : undefined,
  };
}

/**
 * 9. Approve an imported Payana student by ImportID.
 * POST /api/payana-student-grid/imported/approve/{id}
 */
export async function approveImportedPayanaStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/imported/approve/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Imported Payana student approved successfully.');
}

/**
 * 10. Reject an imported Payana student by ImportID.
 * POST /api/payana-student-grid/imported/reject/{id}
 */
export async function rejectImportedPayanaStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/imported/reject/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Imported Payana student rejected successfully.');
}

export const payanaApprovalApi = {
  getList: getPayanaApprovalList,
  getFullList: getPayanaFullList,
  getById: getPayanaStudentById,
  approve: approvePayanaStudent,
  reject: rejectPayanaStudent,
  delete: deletePayanaStudent,
  getImportedList: getImportedPayanaList,
  getImportedById: getImportedPayanaById,
  importExcel: importPayanaExcel,
  approveImported: approveImportedPayanaStudent,
  rejectImported: rejectImportedPayanaStudent,

  queryKeys: {
    list: ['payanaApproval', 'list'] as const,
    fullList: ['payanaApproval', 'fullList'] as const,
    detail: (id: number) => ['payanaApproval', 'detail', id] as const,
    importedList: ['payanaApproval', 'importedList'] as const,
    importedDetail: (id: number) => ['payanaApproval', 'importedDetail', id] as const,
  },
};
