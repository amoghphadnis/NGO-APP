/**
 * VP PUC Student Edit API
 * Route prefix: /api/edit-vp-student/puc (all JWT-protected via [JwtSessionFilter])
 *
 * Endpoints:
 *   GET  /api/edit-vp-student/puc/{id}         → get PUC student details
 *   GET  /api/edit-vp-student/puc/dropdowns    → get PUC edit dropdown options
 *   POST /api/edit-vp-student/puc/{id}/update  → multipart/form-data partial update
 */

import {
  EditMutationResponse,
  PucVpDropdownOption,
  PucVpDropdownsNormalized,
  PucVpStudentDto,
  PucVpUpdateRequest,
} from '@/types/editStudents';
import api from '../client';
import { appendDocumentFiles, appendScalarFields } from '../transformers/multipart';

const BASE_URL = '/edit-vp-student/puc';

function unwrapDataObject(payload: unknown): Record<string, any> {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, any>;
    if (obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)) {
      return obj.data;
    }
    if (obj.Data && typeof obj.Data === 'object' && !Array.isArray(obj.Data)) {
      return obj.Data;
    }
    return obj;
  }
  return {};
}

function toNumberOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function toStringOrNull(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s.length > 0 ? s : null;
}

function normalizeDropdownList(raw: unknown): PucVpDropdownOption[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any) => ({
      id: Number(item?.id ?? item?.Id ?? item?.ID ?? item?.Value ?? item?.value ?? 0),
      name: String(item?.name ?? item?.Name ?? item?.Text ?? item?.text ?? '').trim(),
    }))
    .filter((o) => Number.isFinite(o.id) && o.id > 0 && o.name.length > 0);
}

export function normalizePucVpStudent(payload: unknown): PucVpStudentDto {
  const raw = unwrapDataObject(payload);
  const id = Number(raw.StudentID ?? raw.StudentId ?? raw.studentId ?? raw.Id ?? raw.id ?? 0);

  return {
    StudentID: Number.isFinite(id) ? id : 0,
    StudentName: toStringOrNull(raw.StudentName ?? raw.studentName),
    DateOfBirth: toStringOrNull(raw.DateOfBirth ?? raw.DOB ?? raw.dob),
    GenderID: toNumberOrNull(raw.GenderID ?? raw.GenderId ?? raw.Gender),
    ContactNumber: toStringOrNull(raw.ContactNumber ?? raw.WhatsappNumber ?? raw.contactNumber),
    AlternateNumber: toStringOrNull(raw.AlternateNumber ?? raw.alternateNumber),
    Email: toStringOrNull(raw.Email ?? raw.email),
    Address: toStringOrNull(raw.Address ?? raw.ResidentialAddress ?? raw.address),
    AreaTypeID: toNumberOrNull(raw.AreaTypeID ?? raw.AreaID ?? raw.PlaceID ?? raw.Place),
    DistrictID: toNumberOrNull(raw.DistrictID ?? raw.DistrictId ?? raw.District),
    Taluka: toStringOrNull(raw.Taluka ?? raw.Taluk ?? raw.taluka),
    PinCode: toStringOrNull(raw.PinCode ?? raw.Pincode ?? raw.pinCode),
    FatherName: toStringOrNull(raw.FatherName ?? raw.fatherName),
    MotherName: toStringOrNull(raw.MotherName ?? raw.motherName),
    FatherOccupationID: toNumberOrNull(raw.FatherOccupationID ?? raw.FatherOccupationId ?? raw.FatherOccupation),
    MotherOccupationID: toNumberOrNull(raw.MotherOccupationID ?? raw.MotherOccupationId ?? raw.MotherOccupation),
    FamilyIncome: toNumberOrNull(raw.FamilyIncome ?? raw.FamilyAnnualIncome),
    FamilyMembers: toNumberOrNull(raw.FamilyMembers ?? raw.TotalFamilyMembers),
    CasteCategoryID: toNumberOrNull(raw.CasteCategoryID ?? raw.CategoryID ?? raw.Caste),
    HouseTypeID: toNumberOrNull(raw.HouseTypeID ?? raw.HouseTypeId ?? raw.HouseType),
    MonthlyRent: raw.MonthlyRent ?? raw.monthlyRent ?? null,
    ReferenceSourceID: toNumberOrNull(raw.ReferenceSourceID ?? raw.SourceID ?? raw.ReferenceSource),
    ReferenceSourceOther: toStringOrNull(raw.ReferenceSourceOther ?? raw.referenceSourceOther),
    CourseID: toNumberOrNull(raw.CourseID ?? raw.CourseId ?? raw.CourseJoined),
    CollegeName: toStringOrNull(raw.CollegeName ?? raw.collegeName),
    CollegeTypeID: toNumberOrNull(raw.CollegeTypeID ?? raw.CollegeTypeId ?? raw.CollegeType),
    ExpectedFees: toNumberOrNull(raw.ExpectedFees ?? raw.CollegeFees),
    SecuredPercentage: toNumberOrNull(raw.SecuredPercentage ?? raw.SSLCPercentage),
    TotalMarks: toNumberOrNull(raw.TotalMarks ?? raw.totalMarks),
    HouseVisitLink: toStringOrNull(raw.HouseVisitLink ?? raw.GoogleMapLink),
    StudentPhotoPath: toStringOrNull(raw.StudentPhotoPath ?? raw.StudentPhoto),
    SSLCMarksCardPath: toStringOrNull(raw.SSLCMarksCardPath ?? raw.SSLCMarksCard),
    ElectricityBillPath: toStringOrNull(raw.ElectricityBillPath ?? raw.ElectricityBill),
    RationCardPath: toStringOrNull(raw.RationCardPath ?? raw.RationCards ?? raw.RationCard),
    IncomeCertificatePath: toStringOrNull(raw.IncomeCertificatePath ?? raw.IncomeCertificate),
    FamilyPhotoPath: toStringOrNull(raw.FamilyPhotoPath ?? raw.FamilyPhoto),
    HouseVideoPath: toStringOrNull(raw.HouseVideoPath ?? raw.HouseVideo),
  };
}

export function normalizePucVpDropdowns(payload: unknown): PucVpDropdownsNormalized {
  const root = unwrapDataObject(payload);
  return {
    genders: normalizeDropdownList(root.genders ?? root.Genders),
    areaTypes: normalizeDropdownList(
      root.areaTypes ?? root.AreaTypes ?? root.areas ?? root.Areas ?? root.places ?? root.Places
    ),
    districts: normalizeDropdownList(root.districts ?? root.Districts),
    fatherOccupations: normalizeDropdownList(
      root.fatherOccupations ?? root.FatherOccupations ?? root.occupations ?? root.Occupations
    ),
    motherOccupations: normalizeDropdownList(
      root.motherOccupations ?? root.MotherOccupations ?? root.occupations ?? root.Occupations
    ),
    casteCategories: normalizeDropdownList(
      root.casteCategories ?? root.CasteCategories ?? root.categories ?? root.Categories ?? root.castes ?? root.Castes
    ),
    houseTypes: normalizeDropdownList(root.houseTypes ?? root.HouseTypes),
    referenceSources: normalizeDropdownList(
      root.referenceSources ?? root.ReferenceSources ?? root.sources ?? root.Sources ?? root.referenceList
    ),
    courses: normalizeDropdownList(root.courses ?? root.Courses),
    collegeTypes: normalizeDropdownList(root.collegeTypes ?? root.CollegeTypes),
  };
}

export async function getPucVpStudent(id: number): Promise<PucVpStudentDto> {
  const res = await api.get(`${BASE_URL}/${id}`);
  return normalizePucVpStudent(res.data);
}

export async function getPucVpDropdowns(): Promise<PucVpDropdownsNormalized> {
  const res = await api.get(`${BASE_URL}/dropdowns`);
  return normalizePucVpDropdowns(res.data);
}

export function buildPucVpUpdateFormData(req: PucVpUpdateRequest): FormData {
  const fd = new FormData();
  appendScalarFields(fd, req.fields as Record<string, string | number | boolean | null | undefined>);
  appendDocumentFiles(fd, req.files);
  return fd;
}

export async function updatePucVpStudent(
  id: number,
  req: PucVpUpdateRequest
): Promise<EditMutationResponse<PucVpStudentDto>> {
  const res = await api.post(`${BASE_URL}/${id}/update`, buildPucVpUpdateFormData(req));
  const body = (res.data ?? {}) as Record<string, any>;
  const success = Boolean(body.success ?? body.Success ?? true);
  const message = String(body.message ?? body.Message ?? 'Student updated successfully');
  if (!success) {
    throw new Error(message);
  }
  return {
    success,
    message,
    data: body.data || body.Data ? normalizePucVpStudent(body) : undefined,
  };
}

export const pucVpEditApi = {
  get: getPucVpStudent,
  dropdowns: getPucVpDropdowns,
  update: updatePucVpStudent,
  buildFormData: buildPucVpUpdateFormData,
  queryKeys: {
    detail: (id: number) => ['pucVpEdit', 'detail', id] as const,
    dropdowns: () => ['pucVpEdit', 'dropdowns'] as const,
  },
};
