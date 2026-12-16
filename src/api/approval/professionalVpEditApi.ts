/**
 * VP Format 1.1 Professional Student Edit API
 * Route prefix: /api/edit-vp-student/professional (all JWT-protected via [JwtSessionFilter])
 *
 * Endpoints:
 *   GET  /api/edit-vp-student/professional/{id}        -> get student details (and optional dropdowns)
 *   GET  /api/edit-vp-student/professional/dropdowns   -> get dropdown options
 *   POST /api/edit-vp-student/professional/{id}/update -> multipart/form-data partial update
 */

import {
  EditMutationResponse,
  IdNameDto,
  ProfessionalVpDropdownsNormalized,
  ProfessionalVpStudentDto,
  ProfessionalVpUpdateRequest,
} from '@/types/editStudents';
import api from '../client';
import { appendDocumentFiles, appendScalarFields } from '../transformers/multipart';

const BASE_URL = '/edit-vp-student/professional';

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

export function normalizeProfessionalVpStudent(payload: unknown): ProfessionalVpStudentDto {
  const raw = unwrapDataObject(payload);
  const id = Number(raw.StudentID ?? raw.StudentId ?? raw.studentID ?? raw.studentId ?? raw.Id ?? raw.id ?? 0);

  return {
    StudentID: Number.isFinite(id) ? id : 0,
    StudentName: toStringOrNull(raw.StudentName ?? raw.studentName),
    Email: toStringOrNull(raw.Email ?? raw.email),
    DateOfBirth: toStringOrNull(raw.DateOfBirth ?? raw.DOB ?? raw.dob ?? raw.dateOfBirth),
    MobileNumber: toStringOrNull(
      raw.MobileNumber ?? raw.mobileNumber ?? raw.ContactNumber ?? raw.contactNumber
    ),
    AlternateNumber: toStringOrNull(raw.AlternateNumber ?? raw.alternateNumber),
    Address: toStringOrNull(raw.Address ?? raw.ResidentialAddress ?? raw.address),
    DistrictID: toNumberOrNull(raw.DistrictID ?? raw.DistrictId ?? raw.districtID ?? raw.District),
    OtherDistrict: toStringOrNull(raw.OtherDistrict ?? raw.otherDistrict),
    Taluka: toStringOrNull(raw.Taluka ?? raw.Taluk ?? raw.taluka ?? raw.taluk),
    PinCode: toStringOrNull(raw.PinCode ?? raw.Pincode ?? raw.pinCode ?? raw.pincode),
    GenderID: toNumberOrNull(raw.GenderID ?? raw.GenderId ?? raw.genderID),
    Gender: toStringOrNull(raw.Gender ?? raw.gender ?? raw.GenderName),
    CasteCategoryID: toNumberOrNull(
      raw.CasteCategoryID ?? raw.CategoryID ?? raw.casteCategoryID ?? raw.Caste
    ),
    AreaTypeID: toNumberOrNull(raw.AreaTypeID ?? raw.AreaID ?? raw.PlaceID ?? raw.Place),
    FatherName: toStringOrNull(raw.FatherName ?? raw.fatherName),
    MotherName: toStringOrNull(raw.MotherName ?? raw.motherName),
    FatherOccupationID: toNumberOrNull(
      raw.FatherOccupationID ?? raw.FatherOccupationId ?? raw.fatherOccupationID
    ),
    MotherOccupationID: toNumberOrNull(
      raw.MotherOccupationID ?? raw.MotherOccupationId ?? raw.motherOccupationID
    ),
    FamilyMembers: toNumberOrNull(raw.FamilyMembers ?? raw.TotalFamilyMembers ?? raw.familyMembers),
    FamilyIncome: toNumberOrNull(
      raw.FamilyIncome ?? raw.AnnualIncome ?? raw.FamilyAnnualIncome ?? raw.familyIncome
    ),
    ParentBankBalance: toNumberOrNull(
      raw.ParentBankBalance ?? raw.ParentsBankBalance ?? raw.parentBankBalance
    ),
    PUPercentage: toNumberOrNull(
      raw.PUPercentage ?? raw.SecuredPercentage ?? raw.puPercentage ?? raw.securedPercentage
    ),
    CET_NEET_Rank: toStringOrNull(
      raw.CET_NEET_Rank ?? raw.CetNeetRank ?? raw.ceT_NEET_Rank ?? raw.cet_neet_rank
    ),
    CourseID: toNumberOrNull(raw.CourseID ?? raw.CourseId ?? raw.CourseTypeID ?? raw.courseID),
    CourseStream: toStringOrNull(raw.CourseStream ?? raw.courseStream),
    CollegeName: toStringOrNull(raw.CollegeName ?? raw.collegeName),
    CollegeTypeID: toNumberOrNull(raw.CollegeTypeID ?? raw.CollegeTypeId ?? raw.collegeTypeID),
    CollegeFees: toNumberOrNull(
      raw.CollegeFees ?? raw.ExpectedFees ?? raw.collegeFees ?? raw.expectedFees
    ),
    CollegeContactNumber: toStringOrNull(raw.CollegeContactNumber ?? raw.collegeContactNumber),
    AccountHolderName: toStringOrNull(raw.AccountHolderName ?? raw.accountHolderName),
    AccountNumber: toStringOrNull(
      raw.AccountNumber ?? raw.BankAccountNumber ?? raw.accountNumber
    ),
    IFSCCode: toStringOrNull(raw.IFSCCode ?? raw.IfscCode ?? raw.ifscCode),
    BankName: toStringOrNull(raw.BankName ?? raw.bankName),
    BranchName: toStringOrNull(raw.BranchName ?? raw.branchName),
    HouseVisitLink: toStringOrNull(raw.HouseVisitLink ?? raw.GoogleMapLink ?? raw.houseVisitLink),
    PUCMarksCardPath: toStringOrNull(raw.PUCMarksCardPath ?? raw.pucMarksCardPath),
    IncomeCertificatePath: toStringOrNull(raw.IncomeCertificatePath ?? raw.incomeCertificatePath),
    RationCardPath: toStringOrNull(raw.RationCardPath ?? raw.rationCardPath),
    ElectricityBillPath: toStringOrNull(raw.ElectricityBillPath ?? raw.electricityBillPath),
    CollegeIDPath: toStringOrNull(raw.CollegeIDPath ?? raw.collegeIDPath),
    StudentPhotoPath: toStringOrNull(raw.StudentPhotoPath ?? raw.studentPhotoPath),
    AadharCardPath: toStringOrNull(
      raw.AadharCardPath ?? raw.AadhaarCardPath ?? raw.aadharCardPath
    ),
  };
}

export function normalizeProfessionalVpDropdowns(
  payload: unknown
): ProfessionalVpDropdownsNormalized {
  const obj = (payload && typeof payload === 'object' ? payload : {}) as Record<string, any>;
  const root =
    obj.dropdowns && typeof obj.dropdowns === 'object'
      ? obj.dropdowns
      : unwrapDataObject(payload);

  return {
    genders: normalizeDropdownList(root.genders ?? root.Genders),
    districts: normalizeDropdownList(root.districts ?? root.Districts),
    areas: normalizeDropdownList(
      root.areas ?? root.Areas ?? root.areaTypes ?? root.AreaTypes ?? root.places ?? root.Places
    ),
    castes: normalizeDropdownList(
      root.castes ??
        root.Castes ??
        root.casteCategories ??
        root.CasteCategories ??
        root.categories ??
        root.Categories
    ),
    courses: normalizeDropdownList(
      root.courses ?? root.Courses ?? root.courseTypes ?? root.CourseTypes
    ),
    collegeTypes: normalizeDropdownList(root.collegeTypes ?? root.CollegeTypes),
    fatherOccupations: normalizeDropdownList(
      root.fatherOccupations ?? root.FatherOccupations ?? root.occupations ?? root.Occupations
    ),
    motherOccupations: normalizeDropdownList(
      root.motherOccupations ?? root.MotherOccupations ?? root.occupations ?? root.Occupations
    ),
  };
}

export async function getProfessionalVpStudent(id: number): Promise<ProfessionalVpStudentDto> {
  const res = await api.get(`${BASE_URL}/${id}`);
  return normalizeProfessionalVpStudent(res.data);
}

export async function getProfessionalVpDropdowns(): Promise<ProfessionalVpDropdownsNormalized> {
  const res = await api.get(`${BASE_URL}/dropdowns`);
  return normalizeProfessionalVpDropdowns(res.data);
}

export function buildProfessionalVpUpdateFormData(req: ProfessionalVpUpdateRequest): FormData {
  const fd = new FormData();
  appendScalarFields(
    fd,
    req.fields as Record<string, string | number | boolean | null | undefined>
  );
  appendDocumentFiles(fd, req.files);
  return fd;
}

export async function updateProfessionalVpStudent(
  id: number,
  req: ProfessionalVpUpdateRequest
): Promise<EditMutationResponse<ProfessionalVpStudentDto>> {
  const res = await api.post(`${BASE_URL}/${id}/update`, buildProfessionalVpUpdateFormData(req));
  const body = (res.data ?? {}) as Record<string, any>;
  const success = Boolean(body.success ?? body.Success ?? true);
  const message = String(body.message ?? body.Message ?? 'Professional Student Updated Successfully.');
  if (!success) {
    throw new Error(message);
  }
  return {
    success,
    message,
    data: body.data || body.Data ? normalizeProfessionalVpStudent(body) : undefined,
  };
}

export const professionalVpEditApi = {
  get: getProfessionalVpStudent,
  dropdowns: getProfessionalVpDropdowns,
  update: updateProfessionalVpStudent,
  buildFormData: buildProfessionalVpUpdateFormData,
  queryKeys: {
    detail: (id: number) => ['professionalVpEdit', 'detail', id] as const,
    dropdowns: () => ['professionalVpEdit', 'dropdowns'] as const,
  },
};
