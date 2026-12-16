/**
 * Format 1.1 PUC Student Approval API
 *
 * Controller: VP_Format1_1PUC_GridAPIController
 * Maps to web menu: Approval/Reject -> "Format 1.1 PUC-I Student Approval/Reject"
 *
 * Base Route: /api/format1-1-puc
 *
 * Endpoints (4):
 *   1. GET    /api/format1-1-puc/list         -> { success, count, data: [...] } or array
 *   2. POST   /api/format1-1-puc/approve/{id} -> { success, message }  body: { StudentFormat1ID, Remark }
 *   3. POST   /api/format1-1-puc/reject/{id}  -> { success, message }  body: { StudentFormat1ID, Remark }
 *   4. DELETE /api/format1-1-puc/delete/{id}  -> { success, message }  (soft delete: Status = 0)
 *
 * All endpoints require JWT authentication.
 * Branch Executives are scoped to their mapped districts server-side.
 */

import { ApprovalMutationResponse, ApprovalStudent } from '@/types/approval';
import api from '../client';

const BASE_URL = '/format1-1-puc';

/** Raw row from GET /api/format1-1-puc/list (Format1_1_PUC table) */
export interface RawFormat11PucApprovalStudent {
  StudentFormat1ID: number;
  StudentName: string | null;
  Email: string | null;
  DateOfBirth: string | null;
  ContactNumber: string | null;
  AlternateNumber: string | null;
  GenderName: string | null;
  CategoryName: string | null;
  DistrictName: string | null;
  OtherDistrict: string | null;
  Taluk: string | null;
  ResidentialAddress: string | null;
  FatherOccupation: string | null;
  MotherOccupation: string | null;
  TotalFamilyMembers: number | null;
  FamilyAnnualIncome: number | null;
  SSLCPercentage: number | null;
  CourseName: string | null;
  CollegeName: string | null;
  CollegeTypeName: string | null;
  CollegeFees: number | null;
  CollegeContactNumber: string | null;
  Achievement: string | null;
  ParentsBankBalance: number | null;
  StudentSelfiePath?: string | null;
  SSLCMarksCardPath?: string | null;
  FeeReceiptPath?: string | null;
  BankPassbookPath?: string | null;
  AadhaarCardPath?: string | null;
  Status: string | null;
  CreatedDate: string | null;
  ApproveStatus: string | null;
  Remark: string | null;
}

function unwrapArray(payload: unknown): RawFormat11PucApprovalStudent[] {
  if (Array.isArray(payload)) return payload as RawFormat11PucApprovalStudent[];
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate = obj.data ?? obj.Data ?? obj.items ?? obj.Items;
    if (Array.isArray(candidate)) return candidate as RawFormat11PucApprovalStudent[];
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

function mapToApprovalStudent(raw: RawFormat11PucApprovalStudent): ApprovalStudent {
  return {
    id: raw.StudentFormat1ID,
    studentName: raw.StudentName || 'Unknown',
    email: raw.Email,
    contactNumber: raw.ContactNumber,
    district: raw.OtherDistrict || raw.DistrictName,
    approvalStatus: raw.ApproveStatus || '',
    remark: raw.Remark,
    infoRows: [
      { label: 'District', value: raw.OtherDistrict || raw.DistrictName },
      { label: 'Taluk', value: raw.Taluk },
      { label: 'Course', value: raw.CourseName },
      { label: 'College', value: raw.CollegeName },
      { label: 'SSLC %', value: raw.SSLCPercentage != null ? `${raw.SSLCPercentage}%` : null },
      { label: 'Family Income', value: raw.FamilyAnnualIncome != null ? `₹${raw.FamilyAnnualIncome}` : null },
      { label: 'Contact', value: raw.ContactNumber },
    ],
  };
}

export async function getFormat11PucApprovalList(): Promise<ApprovalStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  return unwrapArray(response.data).map(mapToApprovalStudent);
}

/**
 * 1. Fetch full Format 1.1 PUC student records (all columns + document paths).
 * GET /api/format1-1-puc/list
 */
export async function getFormat11PucFullList(): Promise<RawFormat11PucApprovalStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  return unwrapArray(response.data);
}

/**
 * 2. Approve a Format 1.1 PUC student.
 * POST /api/format1-1-puc/approve/{id}
 */
export async function approveFormat11PucStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/approve/${id}`, {
    StudentFormat1ID: id,
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Format 1.1 PUC student approved successfully.');
}

/**
 * 3. Reject a Format 1.1 PUC student.
 * POST /api/format1-1-puc/reject/{id}
 */
export async function rejectFormat11PucStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/reject/${id}`, {
    StudentFormat1ID: id,
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Format 1.1 PUC student rejected successfully.');
}

/**
 * 4. Soft-delete a Format 1.1 PUC student (Status = 0).
 * DELETE /api/format1-1-puc/delete/{id}
 */
export async function deleteFormat11PucStudent(id: number): Promise<ApprovalMutationResponse> {
  const response = await api.delete(`${BASE_URL}/delete/${id}`);
  return assertMutationSuccess(response.data, 'Format 1.1 PUC student deleted successfully.');
}

export const format11PucApprovalApi = {
  getList: getFormat11PucApprovalList,
  getFullList: getFormat11PucFullList,
  approve: approveFormat11PucStudent,
  reject: rejectFormat11PucStudent,
  delete: deleteFormat11PucStudent,

  queryKey: ['format11PucApproval', 'list'] as const,
  queryKeys: {
    list: ['format11PucApproval', 'list'] as const,
    fullList: ['format11PucApproval', 'fullList'] as const,
  },
  invalidatePrefix: 'format11PucApproval',
};
