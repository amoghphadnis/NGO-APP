/**
 * PUC Student Approval Grid API
 *
 * Controller: VP_StudentApprovalGridApiController
 * Base Route: /api/student-approval-grid
 *
 * Endpoints (12):
 *   1.  GET  /api/student-approval-grid/list
 *   2.  POST /api/student-approval-grid/approve/{id}              (body: { Remark })
 *   3.  POST /api/student-approval-grid/reject/{id}               (body: { Remark })
 *   4.  POST /api/student-approval-grid/delete/{id}
 *   5.  GET  /api/student-approval-grid/edit/{id}
 *   6.  GET  /api/student-approval-grid/genders
 *   7.  GET  /api/student-approval-grid/districts
 *   8.  GET  /api/student-approval-grid/areas
 *   9.  POST /api/student-approval-grid/import                    (multipart form-data: file)
 *   10. GET  /api/student-approval-grid/import-grid
 *   11. POST /api/student-approval-grid/import-grid/approve/{id}  (body: { Remark })
 *   12. POST /api/student-approval-grid/import-grid/reject/{id}   (body: { Remark })
 *
 * All endpoints require JWT authentication (handled via BEARER_REQUIRED_PATHS in client.ts).
 */

import { environment } from '@/config/environment';
import { appendFileToFormData } from '@/submission/attachFiles';
import { UploadableFile } from '@/types/api';
import {
  ApprovalMutationResponse,
  PucApprovalDropdownDto,
  PucApprovalListQueryParams,
  PucApprovalStudent,
  PucApprovalStudentDetail,
  PucImportedStudent,
} from '@/types/pucApproval';
import api from '../client';

const BASE_URL = '/student-approval-grid';
const DEFAULT_MEDIA_ORIGIN = 'https://vpwebservices.testserver.envisage-workflow.in';
const WEBSITE_MEDIA_ORIGIN = 'https://testserver.envisage-workflow.in';

function unwrapArray(payload: unknown): any[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate = obj.data ?? obj.Data ?? obj.items ?? obj.Items ?? obj.students ?? obj.Students;
    if (Array.isArray(candidate)) return candidate;
  }
  return [];
}

function unwrapObject<T>(payload: unknown): T {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)) {
      return obj.data as T;
    }
    if (obj.Data && typeof obj.Data === 'object' && !Array.isArray(obj.Data)) {
      return obj.Data as T;
    }
  }
  return payload as T;
}

function toNullableNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function toNullableString(val: unknown): string | null {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  return s.length > 0 ? s : null;
}

export function normalizeApprovalStudent(raw: Record<string, any>): PucApprovalStudent {
  const id = Number(raw.StudentID ?? raw.studentId ?? raw.Id ?? raw.id ?? 0);
  return {
    StudentID: Number.isFinite(id) ? id : 0,
    StudentName: String(raw.StudentName ?? raw.studentName ?? 'Unknown').trim() || 'Unknown',
    DateOfBirth: toNullableString(raw.DateOfBirth ?? raw.DOB ?? raw.dob),
    GenderID: Number(raw.GenderID ?? raw.genderId ?? 0) || 0,
    GenderName: toNullableString(raw.GenderName ?? raw.Gender ?? raw.gender),
    ContactNumber: toNullableString(raw.ContactNumber ?? raw.WhatsappNumber ?? raw.contactNumber),
    AlternateNumber: toNullableString(raw.AlternateNumber ?? raw.alternateNumber),
    Email: toNullableString(raw.Email ?? raw.EmailAddress ?? raw.email),
    Address: toNullableString(raw.Address ?? raw.ResidentialAddress ?? raw.address),
    AreaTypeName: toNullableString(raw.AreaTypeName ?? raw.Area ?? raw.Place ?? raw.area),
    District: toNullableString(raw.District ?? raw.DistrictName ?? raw.OtherDistrict ?? raw.district),
    Taluka: toNullableString(raw.Taluka ?? raw.Taluk ?? raw.taluk),
    PinCode: toNullableString(raw.PinCode ?? raw.Pincode ?? raw.pinCode),
    FatherName: toNullableString(raw.FatherName ?? raw.fatherName),
    MotherName: toNullableString(raw.MotherName ?? raw.motherName),
    FatherOccupation: toNullableString(raw.FatherOccupation ?? raw.FatherOccupationName ?? raw.fatherOccupation),
    MotherOccupation: toNullableString(raw.MotherOccupation ?? raw.MotherOccupationName ?? raw.motherOccupation),
    FamilyIncome: toNullableNumber(raw.FamilyIncome ?? raw.FamilyAnnualIncome ?? raw.familyIncome),
    FamilyMembers: toNullableNumber(raw.FamilyMembers ?? raw.TotalFamilyMembers ?? raw.familyMembers),
    CategoryName: toNullableString(raw.CategoryName ?? raw.Caste ?? raw.CasteCategory ?? raw.caste),
    HouseTypeName: toNullableString(raw.HouseTypeName ?? raw.HouseType ?? raw.houseType),
    MonthlyRent: toNullableString(raw.MonthlyRent ?? raw.monthlyRent),
    SourceName: toNullableString(raw.SourceName ?? raw.ReferenceSource ?? raw.referenceSource),
    CourseName: toNullableString(
      raw.CourseName ?? raw.CourseJoined ?? raw.Course ?? raw.OtherCourse ?? raw.courseName
    ),
    CollegeName: toNullableString(raw.CollegeName ?? raw.collegeName),
    CollegeTypeName: toNullableString(raw.CollegeTypeName ?? raw.CollegeType ?? raw.collegeType),
    ExpectedFees: toNullableNumber(raw.ExpectedFees ?? raw.CollegeFees ?? raw.expectedFees),
    SecuredPercentage: toNullableNumber(raw.SecuredPercentage ?? raw.Percentage ?? raw.percentage),
    TotalMarks: toNullableNumber(raw.TotalMarks ?? raw.totalMarks),
    Status: toNullableString(raw.Status ?? raw.status),
    ApprovalStatus: String(
      raw.ApprovalStatus ??
        raw.ApproveStatus ??
        raw.Approve ??
        raw.approvalStatus ??
        raw.approveStatus ??
        'Pending'
    ).trim() || 'Pending',
    StudentPhotoPath: toNullableString(raw.StudentPhotoPath ?? raw.StudentPhoto ?? raw.studentPhotoPath),
    SSLCMarksCardPath: toNullableString(raw.SSLCMarksCardPath ?? raw.SSLCMarksCard ?? raw.sslcMarksCardPath),
    ElectricityBillPath: toNullableString(raw.ElectricityBillPath ?? raw.ElectricityBill ?? raw.electricityBillPath),
    RationCardPath: toNullableString(raw.RationCardPath ?? raw.RationCard ?? raw.RationCards ?? raw.rationCardPath),
    IncomeCertificatePath: toNullableString(raw.IncomeCertificatePath ?? raw.IncomeCertificate ?? raw.incomeCertificatePath),
    FamilyPhotoPath: toNullableString(raw.FamilyPhotoPath ?? raw.FamilyPhoto ?? raw.familyPhotoPath),
    HouseVideoPath: toNullableString(raw.HouseVideoPath ?? raw.HouseVideo ?? raw.houseVideoPath),
    HouseVisitLink: toNullableString(raw.HouseVisitLink ?? raw.GoogleMapLink ?? raw.houseVisitLink),
    Remark: toNullableString(raw.Remark ?? raw.Remarks ?? raw.remark),
  };
}

function normalizeMutationResponse(payload: unknown, fallbackMessage: string): ApprovalMutationResponse {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const success = Boolean(obj.Success ?? obj.success ?? true);
    const message = String(obj.Message ?? obj.message ?? fallbackMessage);
    if (!success) {
      throw new Error(message || fallbackMessage);
    }
    return {
      Success: success,
      Message: message,
      Data: obj.Data ?? obj.data,
    };
  }
  return {
    Success: true,
    Message: typeof payload === 'string' && payload.trim() ? payload : fallbackMessage,
  };
}

function normalizeDropdownItem(raw: Record<string, any>): PucApprovalDropdownDto {
  return {
    Id: Number(raw.Id ?? raw.id ?? raw.Value ?? raw.value ?? 0),
    Name: String(raw.Name ?? raw.name ?? raw.Text ?? raw.text ?? ''),
  };
}

/**
 * Build ordered candidate URLs for a stored document/video path so previews can
 * resolve /VPUploads/ (bare filenames) and fall back between the website host and WebServices host.
 */
export function resolveStudentMediaCandidates(
  path?: string | null,
  preferredFolders: readonly string[] = ['VPUploads', 'Uploads']
): string[] {
  const trimmed = path?.trim();
  if (!trimmed) return [];
  if (/^https?:\/\//i.test(trimmed)) return [trimmed];

  const cleaned = trimmed.replace(/^~\/?/, '').replace(/^\/+/, '');
  const baseUrl = environment.API_BASE_URL;
  const primaryOrigin = /^https?:\/\//i.test(baseUrl)
    ? baseUrl.replace(/\/api\/?$/i, '')
    : DEFAULT_MEDIA_ORIGIN;

  const origins = Array.from(new Set([primaryOrigin, WEBSITE_MEDIA_ORIGIN]));

  // Bare filenames live under known upload folders (/VPUploads/, /HouseDocUploads/, /Uploads/)
  if (!cleaned.includes('/')) {
    const candidates: string[] = [];
    for (const folder of preferredFolders) {
      candidates.push(`${WEBSITE_MEDIA_ORIGIN}/${folder}/${cleaned}`);
      candidates.push(`${primaryOrigin}/${folder}/${cleaned}`);
    }
    for (const origin of origins) {
      candidates.push(`${origin}/${cleaned}`);
    }
    return Array.from(new Set(candidates));
  }

  // Known website-hosted virtual upload directories should try WEBSITE_MEDIA_ORIGIN first
  if (/^(VPUploads|HouseDocUploads)\//i.test(cleaned)) {
    return Array.from(
      new Set([
        `${WEBSITE_MEDIA_ORIGIN}/${cleaned}`,
        ...origins.map((origin) => `${origin}/${cleaned}`),
      ])
    );
  }

  return Array.from(
    new Set([
      ...origins.map((origin) => `${origin}/${cleaned}`),
      `${WEBSITE_MEDIA_ORIGIN}/${cleaned}`,
    ])
  );
}

/**
 * Resolve a stored document/video path to an absolute URL suitable for Image, Video, or Linking.
 */
export function resolveStudentMediaUrl(path?: string | null): string | null {
  return resolveStudentMediaCandidates(path)[0] ?? null;
}

/**
 * 1. Fetch all PUC students for the approval grid.
 * GET /api/student-approval-grid/list
 */
export async function getApprovalList(
  params?: PucApprovalListQueryParams
): Promise<PucApprovalStudent[]> {
  const queryParams = new URLSearchParams();
  if (params?.role) queryParams.append('role', params.role);
  if (params?.userId !== undefined) queryParams.append('userId', params.userId.toString());

  const qs = queryParams.toString();
  const url = `${BASE_URL}/list${qs ? `?${qs}` : ''}`;

  const response = await api.get(url);
  return unwrapArray(response.data).map(normalizeApprovalStudent);
}

/**
 * 2. Approve a PUC student application.
 * POST /api/student-approval-grid/approve/{id}
 */
export async function approveStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/approve/${id}`, {
    Remark: remark ?? '',
  });
  return normalizeMutationResponse(response.data, 'Student Approved Successfully');
}

/**
 * 3. Reject a PUC student application.
 * POST /api/student-approval-grid/reject/{id}
 */
export async function rejectStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/reject/${id}`, {
    Remark: remark ?? '',
  });
  return normalizeMutationResponse(response.data, 'Student Rejected Successfully');
}

/**
 * 4. Delete a PUC student record.
 * POST /api/student-approval-grid/delete/{id}
 */
export async function deleteStudent(id: number): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/delete/${id}`);
  return normalizeMutationResponse(response.data, 'Student Deleted Successfully');
}

/**
 * 5. Fetch a single PUC student by ID (for edit/detail view).
 * GET /api/student-approval-grid/edit/{id}
 */
export async function getApprovalStudentById(
  id: number
): Promise<PucApprovalStudentDetail> {
  const response = await api.get(`${BASE_URL}/edit/${id}`);
  return unwrapObject<PucApprovalStudentDetail>(response.data);
}

/**
 * 6. Fetch gender dropdown list.
 * GET /api/student-approval-grid/genders
 */
export async function getGenderList(): Promise<PucApprovalDropdownDto[]> {
  const response = await api.get(`${BASE_URL}/genders`);
  return unwrapArray(response.data).map(normalizeDropdownItem);
}

/**
 * 7. Fetch district dropdown list.
 * GET /api/student-approval-grid/districts
 */
export async function getDistrictList(): Promise<PucApprovalDropdownDto[]> {
  const response = await api.get(`${BASE_URL}/districts`);
  return unwrapArray(response.data).map(normalizeDropdownItem);
}

/**
 * 8. Fetch area type dropdown list.
 * GET /api/student-approval-grid/areas
 */
export async function getAreaList(): Promise<PucApprovalDropdownDto[]> {
  const response = await api.get(`${BASE_URL}/areas`);
  return unwrapArray(response.data).map(normalizeDropdownItem);
}

/**
 * 9. Import PUC students from an Excel (.xlsx) file.
 * POST /api/student-approval-grid/import (multipart/form-data, key: "file")
 */
export async function importStudentsExcel(
  file: UploadableFile & { webFile?: Blob }
): Promise<ApprovalMutationResponse> {
  const formData = new FormData();
  appendFileToFormData(formData, 'file', file);
  const response = await api.post(`${BASE_URL}/import`, formData);
  return normalizeMutationResponse(response.data, 'Excel Imported Successfully');
}

/**
 * 10. Fetch imported PUC student grid rows.
 * GET /api/student-approval-grid/import-grid
 */
export async function getImportedStudentsList(): Promise<PucImportedStudent[]> {
  const response = await api.get(`${BASE_URL}/import-grid`);
  return unwrapArray(response.data).map((raw) => {
    const base = normalizeApprovalStudent(raw);
    const importId = Number(raw.ImportID ?? raw.importId ?? raw.Id ?? raw.id ?? base.StudentID ?? 0);
    return {
      ...base,
      ImportID: Number.isFinite(importId) ? importId : base.StudentID,
      Timestamp: toNullableString(raw.Timestamp),
      ImportedDate: toNullableString(raw.ImportedDate),
    };
  });
}

/**
 * 11. Approve an imported PUC student row.
 * POST /api/student-approval-grid/import-grid/approve/{id}
 */
export async function approveImportedStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/import-grid/approve/${id}`, {
    Remark: remark ?? '',
  });
  return normalizeMutationResponse(response.data, 'Imported Student Approved Successfully');
}

/**
 * 12. Reject an imported PUC student row.
 * POST /api/student-approval-grid/import-grid/reject/{id}
 */
export async function rejectImportedStudent(
  id: number,
  remark?: string
): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/import-grid/reject/${id}`, {
    Remark: remark ?? '',
  });
  return normalizeMutationResponse(response.data, 'Imported Student Rejected Successfully');
}

export const pucApprovalApi = {
  getList: getApprovalList,
  getById: getApprovalStudentById,
  approve: approveStudent,
  reject: rejectStudent,
  delete: deleteStudent,
  getGenders: getGenderList,
  getDistricts: getDistrictList,
  getAreas: getAreaList,
  importExcel: importStudentsExcel,
  getImportGrid: getImportedStudentsList,
  approveImported: approveImportedStudent,
  rejectImported: rejectImportedStudent,
  resolveMediaUrl: resolveStudentMediaUrl,
  resolveMediaCandidates: resolveStudentMediaCandidates,

  queryKeys: {
    list: (params?: PucApprovalListQueryParams) =>
      ['pucApproval', 'list', params] as const,
    detail: (id: number) => ['pucApproval', 'detail', id] as const,
    importGrid: () => ['pucApproval', 'importGrid'] as const,
    genders: () => ['pucApproval', 'genders'] as const,
    districts: () => ['pucApproval', 'districts'] as const,
    areas: () => ['pucApproval', 'areas'] as const,
  },
};
