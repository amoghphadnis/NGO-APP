import { environment } from '@/config/environment';
import { appendFileToFormData } from '@/submission/attachFiles';
import { RenewalPayanaFormValues } from '@/validation/renewalPayanaSchemas';
import api from './client';
import { normalizeApiError, normalizeApiResponse, NormalizedApiResponse } from './transformers/normalizeApiResponse';
import { NormalizedDropdowns, normalizePayanaDropdowns } from './transformers/normalizeDropdowns';

const API_BASE_URL = environment.API_BASE_URL;

export interface RenewalPayanaSubmitResponse {
  success: boolean;
  message: string;
  payanaId?: number;
}

export async function createRenewalPayanaStudent(
  payload: FormData
): Promise<NormalizedApiResponse<any>> {
  try {
    const response = await api.post('/payana-renewal/create', payload);
    return normalizeApiResponse(response.data);
  } catch (error: any) {
    console.error('[createRenewalPayanaStudent] Error:', error);
    return normalizeApiError(error);
  }
}

export async function getPayanaRenewalDropdowns(): Promise<
  NormalizedApiResponse<{
    districts: any[];
    areaTypes: any[];
    places?: any[];
    castes?: any[];
    casteCategories: any[];
    collegeTypes: any[];
    fatherOcc?: any[];
    fatherOccupations: any[];
    motherOcc?: any[];
    motherOccupations: any[];
  }>
> {
  try {
    const response = await api.get('/payana-renewal/dropdowns');
    const dropdownData = response.data.Data || response.data;
    const norm = normalizePayanaDropdowns(dropdownData);
    return {
      success: true,
      data: {
        districts: norm.districts || [],
        areaTypes: norm.areaTypes || norm.places || [],
        places: norm.places || norm.areaTypes || [],
        castes: norm.castes || [],
        casteCategories: norm.castes || [],
        collegeTypes: norm.collegeTypes || [],
        fatherOcc: norm.fatherOcc || [],
        fatherOccupations: norm.fatherOcc || [],
        motherOcc: norm.motherOcc || [],
        motherOccupations: norm.motherOcc || [],
      },
      message: response.data.Message || 'Success',
    };
  } catch (error: any) {
    console.error('[getPayanaRenewalDropdowns] Error:', error);
    return normalizeApiError(error);
  }
}

export async function submitPayanaRenewal(
  values: RenewalPayanaFormValues
): Promise<RenewalPayanaSubmitResponse> {
  const fd = new FormData();

  // Basic info
  fd.append('EmailId', values.emailId || '');
  fd.append('District', values.district || '');
  fd.append('OtherDistrict', values.otherDistrict || '');
  fd.append('Taluk', values.taluk || '');
  fd.append('PayanaId', values.payanaId || '');
  fd.append('StudentName', values.studentName || '');
  fd.append('DateOfBirth', values.dateOfBirth || '');
  fd.append('ResidentialAddress', values.residentialAddress || '');
  fd.append('CurrentAddress', values.currentAddress || '');
  fd.append('PrimaryNumber', values.primaryNumber || '');
  fd.append('AlternateNumber', values.alternateNumber || '');
  fd.append('Place', values.place || '');
  fd.append('Caste', values.caste || '');

  // Family & College
  fd.append('FatherOccupation', values.fatherOccupation || '');
  fd.append('MotherOccupation', values.motherOccupation || '');
  fd.append('OtherOccupation', values.otherOccupation || '');
  fd.append('FamilyIncome', String(values.familyIncome ?? ''));
  fd.append('BankBalance', String(values.bankBalance ?? ''));
  fd.append('CollegeName', values.collegeName || '');
  fd.append('CollegeType', values.collegeType || '');
  fd.append('CollegeContact', values.collegeContact || '');

  // Academic Details
  fd.append('CourseS', values.courseS || '');
  fd.append('CourseStream', values.courseStream || '');
  fd.append('AnnualFees', String(values.annualFees ?? ''));
  fd.append('TotalExpenses', String(values.totalExpenses ?? ''));
  fd.append('ScholarshipAmount', String(values.scholarshipAmount ?? ''));
  fd.append('DonorName', values.donorName || '');
  fd.append('LettersWritten', String(values.lettersWritten ?? ''));
  fd.append('Achievement', values.achievement || '');
  fd.append('Percentage', String(values.percentage ?? ''));
  if (values.cetNeetRank !== undefined && values.cetNeetRank !== null) {
    fd.append('CET_NEET_Rank', String(values.cetNeetRank));
  }

  // Camp Details
  fd.append('InvitedToCamp', values.invitedToCamp || 'No');
  fd.append('AttendedCamp', values.attendedCamp || 'No');
  fd.append('CampCount', String(values.campCount ?? 0));
  fd.append('CampPlace', values.campPlace || '');
  fd.append('VDSSAttended', values.vdssAttended || 'No');
  fd.append('VDSS_Topics', values.vdss_Topics || '');

  // Bank Details
  fd.append('AccountHolder', values.accountHolder || '');
  fd.append('AccountNumber', values.accountNumber || '');
  fd.append('IFSC', values.ifsc || '');
  fd.append('BankName', values.bankName || '');
  fd.append('Branch', values.branch || '');

  // File fields
  appendFileToFormData(fd, 'MarksheetFile', values.marksheetFile);
  appendFileToFormData(fd, 'FeesReceiptFile', values.feesReceiptFile);
  appendFileToFormData(fd, 'PassbookFile', values.passbookFile);
  appendFileToFormData(fd, 'SelfieFile', values.selfieFile);
  appendFileToFormData(fd, 'AadhaarFile', values.aadhaarFile);
  appendFileToFormData(fd, 'ThankingLetter', values.thankingLetterFile);
  appendFileToFormData(fd, 'CET_NEET_RankSheetPath', values.cetNeetRankSheetFile);

  try {
    const response = await api.post('/payana-renewal/create', fd);
    const data = response.data;
    if (!data.Success && !data.success) {
      throw new Error(data.Message || data.message || 'Submission failed');
    }
    return {
      success: true,
      message: data.Message || data.message || 'Submitted successfully',
      payanaId: data.PayanaId ?? data.payanaId,
    };
  } catch (error: any) {
    console.error('[submitPayanaRenewal] Error:', error);
    throw error;
  }
}
