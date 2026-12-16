/**
 * Semi Professional Student EDIT API
 * Controller: EditSemiProfessionalStudentApiIController
 * Route prefix: /api/semi-professional-students (all JWT)
 *
 *   GET  /{id}        -> SemiProfessionalStudentEditDto
 *   GET  /dropdowns   -> SemiProfessionalDropdownsNormalized
 *   POST /{id}/update -> multipart; ApplicationID in URL; partial update
 */

import {
  EditMutationResponse,
  IdNameDto,
  SemiProfessionalDropdownsNormalized,
  SemiProfessionalStudentEditDto,
  SemiProfessionalUpdateRequest,
} from '@/types/editStudents';
import api from '../client';
import { appendDocumentFiles, appendScalarFields } from '../transformers/multipart';

const BASE_URL = '/semi-professional-students';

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

function normalizeDropdownList(raw: unknown): IdNameDto[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any) => ({
      id: Number(item?.id ?? item?.Id ?? item?.ID ?? item?.Value ?? item?.value ?? 0),
      name: String(item?.name ?? item?.Name ?? item?.Text ?? item?.text ?? '').trim(),
    }))
    .filter((o) => Number.isFinite(o.id) && o.id > 0 && o.name.length > 0);
}

export function normalizeSemiProfessionalStudent(payload: unknown): SemiProfessionalStudentEditDto {
  const raw = unwrapDataObject(payload);
  const id = Number(raw.ApplicationID ?? raw.ApplicationId ?? raw.applicationId ?? raw.Id ?? raw.id ?? 0);

  return {
    ApplicationID: Number.isFinite(id) ? id : 0,
    Email: toStringOrNull(raw.Email ?? raw.email),
    StudentName: toStringOrNull(raw.StudentName ?? raw.studentName),
    DOB: toStringOrNull(raw.DOB ?? raw.DateOfBirth ?? raw.dob),
    ContactNumber: toStringOrNull(raw.ContactNumber ?? raw.contactNumber),
    AlternateNumber: toStringOrNull(raw.AlternateNumber ?? raw.alternateNumber),
    ResidentialAddress: toStringOrNull(raw.ResidentialAddress ?? raw.Address ?? raw.residentialAddress),
    GoogleMapLink: toStringOrNull(raw.GoogleMapLink ?? raw.HouseVisitLink ?? raw.googleMapLink),
    AreaTypeID: toNumberOrNull(raw.AreaTypeID ?? raw.AreaID ?? raw.PlaceID),
    DistrictID: toNumberOrNull(raw.DistrictID ?? raw.DistrictId ?? raw.District),
    OtherDistrict: toStringOrNull(raw.OtherDistrict ?? raw.otherDistrict),
    GenderID: toNumberOrNull(raw.GenderID ?? raw.GenderId ?? raw.Gender),
    CasteCategoryID: toNumberOrNull(raw.CasteCategoryID ?? raw.CategoryID ?? raw.Caste),
    FatherName: toStringOrNull(raw.FatherName ?? raw.fatherName),
    MotherName: toStringOrNull(raw.MotherName ?? raw.motherName),
    FatherOccupationID: toNumberOrNull(raw.FatherOccupationID ?? raw.FatherOccupationId),
    MotherOccupationID: toNumberOrNull(raw.MotherOccupationID ?? raw.MotherOccupationId),
    FamilyMembers: toNumberOrNull(raw.FamilyMembers ?? raw.TotalFamilyMembers),
    HouseTypeID: toNumberOrNull(raw.HouseTypeID ?? raw.HouseTypeId ?? raw.HouseType),
    MonthlyRent: toNumberOrNull(raw.MonthlyRent ?? raw.monthlyRent),
    FamilyIncome: toNumberOrNull(raw.FamilyIncome ?? raw.FamilyAnnualIncome),
    PUPercentage: toNumberOrNull(raw.PUPercentage ?? raw.puPercentage),
    CETRank: raw.CETRank ?? raw.cetRank ?? null,
    PTRank: raw.PTRank ?? raw.ptRank ?? null,
    CourseApplying: toStringOrNull(raw.CourseApplying ?? raw.courseApplying),
    CourseStream: toStringOrNull(raw.CourseStream ?? raw.courseStream),
    StudentSelfiePath: toStringOrNull(raw.StudentSelfiePath ?? raw.StudentSelfie),
    CETRankSheetPath: toStringOrNull(raw.CETRankSheetPath ?? raw.CETNEETRankSheetPath ?? raw.CETRankSheet),
    PTRankSheetPath: toStringOrNull(raw.PTRankSheetPath ?? raw.PTRankSheet),
    DwellingUnitPhotoPath: toStringOrNull(raw.DwellingUnitPhotoPath ?? raw.DwellingUnitPhoto),
    MarksSheet12Path: toStringOrNull(raw.MarksSheet12Path ?? raw.MarksSheet12),
    HouseVideoPath: toStringOrNull(raw.HouseVideoPath ?? raw.HouseVideo),
    ElectricityBillPath: toStringOrNull(raw.ElectricityBillPath ?? raw.ElectricityBill),
    IncomeCertificatePath: toStringOrNull(raw.IncomeCertificatePath ?? raw.IncomeCertificate),
    RationCardPath: toStringOrNull(raw.RationCardPath ?? raw.RationCard),
  };
}

export function normalizeSemiProfessionalDropdowns(payload: unknown): SemiProfessionalDropdownsNormalized {
  const root = unwrapDataObject(payload);
  return {
    areas: normalizeDropdownList(root.areas ?? root.Areas ?? root.areaTypes ?? root.AreaTypes),
    districts: normalizeDropdownList(root.districts ?? root.Districts),
    genders: normalizeDropdownList(root.genders ?? root.Genders),
    castes: normalizeDropdownList(
      root.castes ?? root.Castes ?? root.casteCategories ?? root.CasteCategories ?? root.categories ?? root.Categories
    ),
    fatherOccupations: normalizeDropdownList(
      root.fatherOccupations ?? root.FatherOccupations ?? root.occupations ?? root.Occupations
    ),
    motherOccupations: normalizeDropdownList(
      root.motherOccupations ?? root.MotherOccupations ?? root.occupations ?? root.Occupations
    ),
    houseTypes: normalizeDropdownList(root.houseTypes ?? root.HouseTypes),
  };
}

export async function getSemiProfessionalStudent(id: number): Promise<SemiProfessionalStudentEditDto> {
  const res = await api.get(`${BASE_URL}/${id}`);
  return normalizeSemiProfessionalStudent(res.data);
}

export async function getSemiProfessionalEditDropdowns(): Promise<SemiProfessionalDropdownsNormalized> {
  const res = await api.get(`${BASE_URL}/dropdowns`);
  return normalizeSemiProfessionalDropdowns(res.data);
}

export function buildSemiProfessionalUpdateFormData(req: SemiProfessionalUpdateRequest): FormData {
  const fd = new FormData();
  appendScalarFields(
    fd,
    req.fields as Record<string, string | number | boolean | null | undefined>
  );
  appendDocumentFiles(fd, req.files);
  return fd;
}

export async function updateSemiProfessionalStudent(
  id: number,
  req: SemiProfessionalUpdateRequest
): Promise<EditMutationResponse<SemiProfessionalStudentEditDto>> {
  const res = await api.post(`${BASE_URL}/${id}/update`, buildSemiProfessionalUpdateFormData(req));
  const body = (res.data ?? {}) as Record<string, any>;
  const success = Boolean(body.success ?? body.Success ?? true);
  const message = String(body.message ?? body.Message ?? 'Student updated successfully');
  if (!success) {
    throw new Error(message);
  }
  return {
    success,
    message,
    data: body.data || body.Data ? normalizeSemiProfessionalStudent(body) : undefined,
  };
}

export const semiProfessionalEditApi = {
  get: getSemiProfessionalStudent,
  dropdowns: getSemiProfessionalEditDropdowns,
  update: updateSemiProfessionalStudent,
  buildFormData: buildSemiProfessionalUpdateFormData,
  queryKeys: {
    detail: (id: number) => ['semiProfessional', 'edit', id] as const,
    dropdowns: () => ['semiProfessional', 'editDropdowns'] as const,
  },
};
