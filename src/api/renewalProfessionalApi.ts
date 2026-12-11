import { environment } from '@/config/environment';
import { UploadedDocument } from '@/types/documents';
import { RenewalProfessionalFormValues } from '@/validation/renewalProfessionalSchemas';
import api from './client';
import { normalizeApiError, normalizeApiResponse, NormalizedApiResponse } from './transformers/normalizeApiResponse';
import { NormalizedDropdowns, normalizeProfessionalDropdowns } from './transformers/normalizeDropdowns';

const API_BASE_URL = environment.API_BASE_URL;

export interface RenewalProfessionalSubmitResponse {
  success: boolean;
  message: string;
  prId?: number;
}

export async function createRenewalProfessionalStudent(
  payload: FormData
): Promise<NormalizedApiResponse<any>> {
  try {
    const response = await api.post('/professional-renewal1/create', payload);
    return normalizeApiResponse(response.data);
  } catch (error: any) {
    console.error('[createRenewalProfessionalStudent] Error:', error);
    return normalizeApiError(error);
  }
}

/**
 * Gets Professional Renewal dropdown data
 * GET /professional-renewal1/dropdowns
 */
export async function getRenewalProfessionalDropdowns(): Promise<
  NormalizedApiResponse<NormalizedDropdowns>
> {
  try {
    const response = await api.get('/professional-renewal1/dropdowns');
    
    // Handle both wrapped (data.Data) and unwrapped (data) responses
    const dropdownData = response.data.Data || response.data;
    const normalizedDropdowns = normalizeProfessionalDropdowns(dropdownData);

    return {
      success: true,
      data: normalizedDropdowns,
      message: response.data.Message || response.data.message || 'Success',
    };
  } catch (error: any) {
    console.error('[getRenewalProfessionalDropdowns] Error:', error);
    return normalizeApiError(error);
  }
}

import { appendFileToFormData } from '@/submission/attachFiles';

export async function submitRenewalProfessional(
  values: RenewalProfessionalFormValues
): Promise<RenewalProfessionalSubmitResponse> {
  const formData = new FormData();

  // Text fields
  formData.append('ApplicantName', values.applicantName);
  formData.append('VPIDNumber', values.vpidNumber);
  formData.append('WhatsAppNumber', values.whatsAppNumber);
  formData.append('AlternateNumber', values.alternateNumber || '');
  formData.append('EmailID', values.emailID);
  formData.append('District', values.district);
  formData.append('Taluk', values.taluk);
  formData.append('ResidentialAddress', values.residentialAddress);
  formData.append('Gender', values.gender);
  formData.append('StudentAchievement', values.studentAchievement || '');
  formData.append('LatestResultPercentage', String(values.latestResultPercentage ?? ''));
  formData.append('TotalScholarshipAmount', String(values.totalScholarshipAmount ?? ''));
  formData.append('DonorName', values.donorName || '');
  formData.append('LettersWrittenToDonor', String(values.lettersWrittenToDonor ?? ''));
  formData.append('CourseStudyingApplying', values.courseStudyingApplying || '');
  formData.append('CurrentCourseYear', String(values.currentCourseYear ?? ''));
  formData.append('CourseStream', values.courseStream || '');
  formData.append('CollegeName', values.collegeName || '');
  formData.append('CollegeContactNumber', values.collegeContactNumber || '');
  formData.append('CollegeType', values.collegeType || '');
  formData.append('ExpectedCollegeFees', String(values.expectedCollegeFees ?? ''));
  formData.append('TotalEducationalExpenses', String(values.totalEducationalExpenses ?? ''));
  formData.append('AccountHolderName', values.accountHolderName);
  formData.append('BankAccountNumber', values.bankAccountNumber);
  formData.append('BankName', values.bankName);
  formData.append('IFSCCode', values.ifscCode);
  formData.append('BankBranchName', values.bankBranchName);
  formData.append('ParentsBankBalance', String(values.parentsBankBalance ?? ''));

  // File fields
  appendFileToFormData(formData, 'LatestMarksheetFile', values.latestMarksheetFile);
  appendFileToFormData(formData, 'StudentPassbookFile', values.studentPassbookFile);
  appendFileToFormData(formData, 'StudentSelfieFile', values.studentSelfieFile);
  appendFileToFormData(formData, 'CollegeFrontPhotoFile', values.collegeFrontPhotoFile);
  appendFileToFormData(formData, 'ThankingVideoFile', values.thankingVideoFile);
  appendFileToFormData(formData, 'ParentsPassbookFile', values.parentsPassbookFile);
  appendFileToFormData(formData, 'FeesReceiptPath', values.feesReceiptFile);
  appendFileToFormData(formData, 'ThankingVolunteerLetterPath', values.thankingVolunteerLetterFile);
  appendFileToFormData(formData, 'ThankingDonarLetterPath', values.thankingDonorLetterFile);

  try {
    const response = await api.post('/professional-renewal1/create', formData);
    
    const data = response.data;

    if (!data.Success && !data.success) {
      throw new Error(data.Message || data.message || 'Submission failed');
    }

    return {
      success: true,
      message: data.Message || data.message || 'Submitted successfully',
      prId: data.PRId ?? data.prId,
    };
  } catch (error: any) {
    console.error('[submitRenewalProfessional] Error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      payloadKeys: (formData as any).getParts?.().map((p: any) => p.fieldName) ?? [],
    });
    throw error;
  }
}
