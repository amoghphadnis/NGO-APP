/**
 * Format 1.1 New Professional Student Approval API
 *
 * Controller: VP_ProfessionalStudentApprovalGridAPIController
 * Maps to web menu: Approval/Reject -> "Format 1.1 New Professional Student Approval/Reject"
 *
 * Base Route: /api/professional-student-approval
 *
 * Endpoints (5):
 *   1. GET  /api/professional-student-approval/index        -> Health check
 *   2. GET  /api/professional-student-approval/list         -> { success, count, data: [...] }
 *   3. POST /api/professional-student-approval/approve/{id} -> { success, message } body: { Remark }
 *   4. POST /api/professional-student-approval/reject/{id}  -> { success, message } body: { Remark }
 *   5. POST /api/professional-student-approval/delete/{id}  -> { success, message } (soft delete Status = 0)
 *
 * All protected endpoints require JWT authentication.
 * Branch Executives are scoped to their mapped districts server-side.
 */

import { ApprovalMutationResponse, ApprovalStudent } from '@/types/approval';
import api from '../client';

const BASE_URL = '/professional-student-approval';

/** Raw row from GET /api/professional-student-approval/list (ProfessionalStudents) */
export interface RawProfessionalFormat11ApprovalStudent {
  StudentID: number;
  StudentName: string | null;
  Email: string | null;
  DateOfBirth: string | null;
  District: string | null;
  OtherDistrict: string | null;
  Taluka?: string | null;
  Taluk?: string | null;
  Address: string | null;
  ContactNumber: string | null;
  AlternateNumber: string | null;
  GenderName?: string | null;
  Gender?: string | null;
  castCategoryName?: string | null;
  CasteCategory?: string | null;
  AreaTypeName?: string | null;
  AreaType?: string | null;
  FatherOccupation: string | null;
  MotherOccupation: string | null;
  FamilyMembers: number | null;
  FamilyIncome?: number | null;
  AnnualIncome?: number | null;
  SecuredPercentage?: number | null;
  PUPercentage?: number | null;
  CET_NEET_Rank: string | null;
  CourseTypeName?: string | null;
  CourseType?: string | null;
  CollegeName: string | null;
  CollegeTypeName?: string | null;
  CollegeType?: string | null;
  ExpectedFees?: number | null;
  CollegeFees?: number | null;
  CollegeContactNumber: string | null;
  ParentBankBalance: string | number | null;
  StudentPhotoPath?: string | null;
  PUCMarksCardPath?: string | null;
  IncomeCertificatePath?: string | null;
  RationCardPath?: string | null;
  ElectricityBillPath?: string | null;
  CollegeIDPath?: string | null;
  AdmissionProofPath?: string | null;
  FeesReceiptPath?: string | null;
  ExpenditureCertificatePath?: string | null;
  CollegePhotoPath?: string | null;
  DwellingPhotoPath?: string | null;
  CET_NEET_RankSheetPath?: string | null;
  BankPassbookPath?: string | null;
  BankStatementPath?: string | null;
  AadharCardPath?: string | null;
  DeclarationLetterPath?: string | null;
  Status: string | null;
  ApproveStatus: string | null;
  HouseVisitLink: string | null;
  Remark: string | null;
}

function unwrapArray(payload: unknown): RawProfessionalFormat11ApprovalStudent[] {
  if (Array.isArray(payload)) return payload as RawProfessionalFormat11ApprovalStudent[];
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate = obj.data ?? obj.Data ?? obj.items ?? obj.Items;
    if (Array.isArray(candidate)) return candidate as RawProfessionalFormat11ApprovalStudent[];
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

function mapToApprovalStudent(raw: RawProfessionalFormat11ApprovalStudent): ApprovalStudent {
  const courseType = raw.CourseTypeName ?? raw.CourseType ?? null;
  const pct = raw.SecuredPercentage ?? raw.PUPercentage ?? null;
  const income = raw.FamilyIncome ?? raw.AnnualIncome ?? null;

  return {
    id: raw.StudentID,
    studentName: raw.StudentName || 'Unknown',
    email: raw.Email,
    contactNumber: raw.ContactNumber,
    district: raw.OtherDistrict || raw.District,
    approvalStatus: raw.ApproveStatus || '',
    remark: raw.Remark,
    infoRows: [
      { label: 'District', value: raw.OtherDistrict || raw.District },
      { label: 'Course Type', value: courseType },
      { label: 'College', value: raw.CollegeName },
      { label: 'PU %', value: pct?.toString() ?? null },
      { label: 'CET/NEET Rank', value: raw.CET_NEET_Rank },
      { label: 'Annual Income', value: income?.toString() ?? null },
      { label: 'Contact', value: raw.ContactNumber },
    ],
  };
}

/**
 * 1. Health check endpoint.
 * GET /api/professional-student-approval/index
 */
export async function checkProfessionalFormat11Index(): Promise<ApprovalMutationResponse> {
  const response = await api.get(`${BASE_URL}/index`);
  return assertMutationSuccess(response.data, 'Professional Student Approval API is working.');
}

export async function getProfessionalFormat11ApprovalList(): Promise<ApprovalStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  return unwrapArray(response.data).map(mapToApprovalStudent);
}

/**
 * 2. Fetch full Format 1.1 Professional student records (all columns + 16 document paths + HouseVisitLink).
 * GET /api/professional-student-approval/list
 */
export async function getProfessionalFormat11FullList(): Promise<
  RawProfessionalFormat11ApprovalStudent[]
> {
  const response = await api.get(`${BASE_URL}/list`);
  return unwrapArray(response.data);
}

/**
 * 3. Approve a Format 1.1 Professional student.
 * POST /api/professional-student-approval/approve/{id}
 */
export async function approveProfessionalFormat11Student(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/approve/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Professional student approved successfully.');
}

/**
 * 4. Reject a Format 1.1 Professional student.
 * POST /api/professional-student-approval/reject/{id}
 */
export async function rejectProfessionalFormat11Student(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/reject/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Professional student rejected successfully.');
}

/**
 * 5. Soft-delete a Format 1.1 Professional student (Status = 0).
 * POST /api/professional-student-approval/delete/{id}
 */
export async function deleteProfessionalFormat11Student(
  id: number
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/delete/${id}`);
  return assertMutationSuccess(response.data, 'Professional student deleted successfully.');
}

export const professionalFormat11ApprovalApi = {
  checkIndex: checkProfessionalFormat11Index,
  getList: getProfessionalFormat11ApprovalList,
  getFullList: getProfessionalFormat11FullList,
  approve: approveProfessionalFormat11Student,
  reject: rejectProfessionalFormat11Student,
  delete: deleteProfessionalFormat11Student,

  queryKey: ['professionalFormat11Approval', 'list'] as const,
  queryKeys: {
    list: ['professionalFormat11Approval', 'list'] as const,
    fullList: ['professionalFormat11Approval', 'fullList'] as const,
  },
  invalidatePrefix: 'professionalFormat11Approval',
};
