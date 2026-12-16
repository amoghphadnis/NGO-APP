/**
 * House Visit API
 *
 * Endpoints:
 * - PUC / Payana / Professional:
 *   - GET  /api/housevisit/create?studentId={id}&source={PUC|Payana|Professional}
 *   - POST /api/housevisit/create (multipart/form-data)
 * - Semi-Professional:
 *   - GET  /api/semiprofessionalhousevisit/create?studentId={id}&source=SemiProfessional
 *   - POST /api/semiprofessionalhousevisit/create (multipart/form-data)
 */

import { DocumentFile } from '@/types/documents';
import {
  FamilyMemberDto,
  HouseVisitApiResponse,
  HouseVisitMultipartPayload,
} from '@/types/houseVisit';
import api from '../client';
import { appendDocumentFile } from '../transformers/multipart';

const HOUSE_VISIT_PREFIX = '/housevisit';
const SEMI_PROF_HOUSE_VISIT_PREFIX = '/semiprofessionalhousevisit';

export type NormalizedHouseVisitSource =
  | 'PUC'
  | 'Payana'
  | 'Professional'
  | 'SemiProfessional';

export interface HouseVisitStudentDetails {
  StudentID: number;
  StudentName: string;
  Source: string;
}

const SOURCE_MAP: Record<string, NormalizedHouseVisitSource> = {
  puc: 'PUC',
  payana: 'Payana',
  professional: 'Professional',
  semiprofessional: 'SemiProfessional',
};

export function normalizeHouseVisitSource(source: string): NormalizedHouseVisitSource {
  const key = source.trim().toLowerCase();
  return SOURCE_MAP[key] || 'PUC';
}

export function getHouseVisitPrefix(source: string): string {
  return normalizeHouseVisitSource(source) === 'SemiProfessional'
    ? SEMI_PROF_HOUSE_VISIT_PREFIX
    : HOUSE_VISIT_PREFIX;
}

/**
 * Appends a string field to FormData only when it is defined.
 */
function appendIfDefined(formData: FormData, key: string, value: string | undefined): void {
  if (value !== undefined) {
    formData.append(key, value);
  }
}

/**
 * Build multipart/form-data payload from house visit form values.
 *
 * Important:
 * - Do NOT set a manual Content-Type header; fetch must generate the boundary.
 * - FamilyMembers is appended as a single JSON string.
 * - HousePhoto is a single image file.
 * - UploadedFile is appended once per file under the same field name.
 * - source is a normal form field, not a query parameter.
 */
export function buildHouseVisitFormData(
  payload: HouseVisitMultipartPayload
): FormData {
  const formData = new FormData();

  // Core identifiers
  formData.append('source', normalizeHouseVisitSource(payload.Source));
  formData.append('StudentID', String(payload.StudentID));
  formData.append('StudentName', payload.StudentName);
  formData.append('Address', payload.Address);

  // Basic details
  appendIfDefined(formData, 'CourseInstitution', payload.CourseInstitution);
  appendIfDefined(formData, 'VisitDate', payload.VisitDate);
  appendIfDefined(formData, 'FieldSupervisorName', payload.FieldSupervisorName);
  appendIfDefined(formData, 'PersonsInteracted', payload.PersonsInteracted);

  // Housing & social
  appendIfDefined(formData, 'HouseType', payload.HouseType);
  appendIfDefined(formData, 'Ownership', payload.Ownership);
  appendIfDefined(formData, 'Rooms', payload.Rooms);
  appendIfDefined(formData, 'Floor', payload.Floor);
  appendIfDefined(formData, 'RationCardType', payload.RationCardType);
  appendIfDefined(formData, 'DigitalAccess', payload.DigitalAccess);
  appendIfDefined(formData, 'LivingCondition', payload.LivingCondition);
  appendIfDefined(formData, 'LatestElecBill', payload.LatestElecBill);
  appendIfDefined(formData, 'ElecUnitsCons', payload.ElecUnitsCons);
  appendIfDefined(formData, 'InternetBillCharges', payload.InternetBillCharges);
  appendIfDefined(formData, 'RemarkGeneralLivingCondition', payload.RemarkGeneralLivingCondition);

  // Family members as JSON string
  const familyMembers = (payload.FamilyMembers || []).filter(
    (m: FamilyMemberDto) => m.Name.trim() || m.Relation.trim()
  );
  if (familyMembers.length > 0) {
    formData.append('FamilyMembers', JSON.stringify(familyMembers));
  }

  appendIfDefined(formData, 'Totalfamily', payload.Totalfamily);

  // Income
  appendIfDefined(formData, 'PrimaryIncomeSource', payload.PrimaryIncomeSource);
  appendIfDefined(formData, 'NatureofIncome', payload.NatureofIncome);
  appendIfDefined(formData, 'PrimaryEarning', payload.PrimaryEarning);
  appendIfDefined(formData, 'AverageIncome', payload.AverageIncome);
  appendIfDefined(formData, 'IncomeShocks', payload.IncomeShocks);

  // Land
  appendIfDefined(formData, 'AgriculturalLand', payload.AgriculturalLand);
  appendIfDefined(formData, 'WaterSource', payload.WaterSource);
  appendIfDefined(formData, 'CropPattern', payload.CropPattern);
  appendIfDefined(formData, 'OtherLandHoldings', payload.OtherLandHoldings);

  // Education
  appendIfDefined(formData, 'TotalChildrenStudying', payload.TotalChildrenStudying);
  appendIfDefined(formData, 'AnnualEducationExpense', payload.AnnualEducationExpense);
  appendIfDefined(formData, 'ScholarshipSupport', payload.ScholarshipSupport);
  appendIfDefined(formData, 'GovernmentSchemes', payload.GovernmentSchemes);

  // Debt
  appendIfDefined(formData, 'EducationalLoanAmount', payload.EducationalLoanAmount);
  appendIfDefined(formData, 'AnyOutstandingLoans', payload.AnyOutstandingLoans);
  appendIfDefined(formData, 'OutstandingLoanAmount', payload.OutstandingLoanAmount);
  appendIfDefined(formData, 'MonthlyEMI', payload.MonthlyEMI);

  // Health
  appendIfDefined(formData, 'HealthVulnerability', payload.HealthVulnerability);
  appendIfDefined(formData, 'HealthVulnerabilityRemarks', payload.HealthVulnerabilityRemarks);

  // Assets & development
  appendIfDefined(formData, 'Assets', payload.Assets);
  appendIfDefined(formData, 'Extracurricular', payload.Extracurricular);
  appendIfDefined(formData, 'StudentAspiration', payload.StudentAspiration);
  appendIfDefined(formData, 'ConsentParticipation', payload.ConsentParticipation);
  appendIfDefined(formData, 'Remarks', payload.Remarks);

  // Assessment
  appendIfDefined(formData, 'HouseholdVulnerabilityLevel', payload.HouseholdVulnerabilityLevel);
  appendIfDefined(formData, 'StudentMotivation', payload.StudentMotivation);
  appendIfDefined(formData, 'Recommendation', payload.Recommendation);
  appendIfDefined(formData, 'SupervisorJustification', payload.SupervisorJustification);

  // Declaration
  appendIfDefined(formData, 'DeclarationConfirmation', payload.DeclarationConfirmation);
  appendIfDefined(formData, 'DeclarationDate', payload.DeclarationDate);

  // Approval status
  if (payload.VolunteerApprovalStatus) {
    formData.append('VolunteerApprovalStatus', payload.VolunteerApprovalStatus);
  }

  // House photo (single, jpg/jpeg/png)
  if (payload.HousePhoto) {
    appendDocumentFile(formData, 'HousePhoto', payload.HousePhoto);
  }

  // Supporting documents (multiple, any file type)
  (payload.UploadedFiles || []).forEach((file: DocumentFile) => {
    appendDocumentFile(formData, 'UploadedFile', file);
  });

  return formData;
}

/**
 * Fetch student details for opening the house visit creation form.
 */
export async function getHouseVisitStudent(
  studentId: number,
  source: string
): Promise<HouseVisitStudentDetails> {
  const normalizedSource = normalizeHouseVisitSource(source);
  const prefix = getHouseVisitPrefix(normalizedSource);
  const url = `${prefix}/create?studentId=${studentId}&source=${encodeURIComponent(normalizedSource)}`;
  const response = await api.get(url);
  const data = response.data as any;
  if (data?.Success === false || data?.success === false) {
    throw new Error(data?.Message || data?.message || 'Failed to load student details');
  }
  return {
    StudentID: data?.StudentID ?? studentId,
    StudentName: data?.StudentName ?? '',
    Source: data?.Source ?? normalizedSource,
  };
}

/**
 * Create a house visit record with full form data as multipart/form-data.
 */
export async function createHouseVisit(
  payload: HouseVisitMultipartPayload
): Promise<HouseVisitApiResponse> {
  const prefix = getHouseVisitPrefix(payload.Source);
  const url = `${prefix}/create`;
  const formData = buildHouseVisitFormData(payload);

  const response = await api.post(url, formData);
  const data = response.data as any;

  if (!response.ok || data?.success === false || data?.Success === false) {
    return {
      success: false,
      message: data?.message || data?.Message || 'Failed to create house visit',
      errors: data?.errors,
    };
  }

  return {
    success: true,
    message: data?.message || data?.Message || 'House visit created successfully',
    houseVisitId: data?.houseVisitID ?? data?.houseVisitId,
  };
}

export interface HouseVisitLinkOptions {
  revisit?: boolean;
  houseVisitId?: number;
  address?: string;
  courseInstitution?: string;
}

/**
 * Generate house visit link for navigation
 */
export function getHouseVisitLink(
  studentId: number,
  source: 'professional' | 'puc' | 'payana' | 'semiProfessional',
  studentName?: string,
  options?: HouseVisitLinkOptions
): string {
  const qs = new URLSearchParams({
    studentId: String(studentId),
    source,
    studentName: studentName ?? '',
  });
  if (options?.revisit) {
    qs.set('revisit', '1');
  }
  if (options?.houseVisitId && options.houseVisitId > 0) {
    qs.set('houseVisitId', String(options.houseVisitId));
  }
  if (options?.address?.trim()) {
    qs.set('address', options.address.trim());
  }
  if (options?.courseInstitution?.trim()) {
    qs.set('courseInstitution', options.courseInstitution.trim());
  }
  return `/housevisit/create?${qs.toString()}`;
}

/**
 * Hook-compatible wrapper
 */
export const houseVisitApi = {
  getStudent: getHouseVisitStudent,
  create: createHouseVisit,
  getLink: getHouseVisitLink,
  buildFormData: buildHouseVisitFormData,
};
