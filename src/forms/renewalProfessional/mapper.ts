/**
 * Professional Renewal Form Mapper
 * Converts unified / step form state to the backend multipart contract for:
 * POST /ProfessionalRenewal/ProfessionalRenewal (/professionalrenewal/create)
 */

import { appendFileToFormData } from '@/submission/attachFiles';
import '@/utils/polyfillFormData';

export function renewalProfessionalMapper(formData: any): FormData {
  const fd = new FormData();

  const isUnified = Boolean(formData && (formData.personal || formData.academic || formData.bank || formData.documents));

  const personal = isUnified ? formData.personal || {} : formData || {};
  const academic = isUnified ? formData.academic || {} : formData || {};
  const bank = isUnified ? formData.bank || {} : formData || {};
  const documents = isUnified ? formData.documents || {} : formData || {};

  // Text fields
  fd.append('ApplicantName', personal.applicantName || '');
  fd.append('VPIDNumber', personal.vpidNumber || '');
  fd.append('WhatsAppNumber', personal.whatsAppNumber || '');
  fd.append('AlternateNumber', personal.alternateNumber || '');
  fd.append('EmailID', personal.emailID || '');
  fd.append('District', personal.district || '');
  fd.append('OtherDistrict', personal.otherDistrict || '');
  fd.append('Taluk', personal.taluk || '');
  fd.append('ResidentialAddress', personal.residentialAddress || '');
  fd.append('Gender', personal.gender || '');

  // Academic Details
  fd.append('StudentAchievement', academic.studentAchievement || '');
  fd.append('LatestResultPercentage', String(academic.latestResultPercentage ?? 0));
  fd.append('TotalScholarshipAmount', String(academic.totalScholarshipAmount ?? 0));
  fd.append('DonorName', academic.donorName || '');
  fd.append('LettersWrittenToDonor', String(academic.lettersWrittenToDonor ?? 0));
  fd.append('CourseStudyingApplying', academic.courseStudyingApplying || '');
  fd.append('CurrentCourseYear', String(academic.currentCourseYear ?? 1));
  fd.append('CourseStream', academic.courseStream || '');
  fd.append('CollegeName', academic.collegeName || '');
  fd.append('CollegeContactNumber', academic.collegeContactNumber || '');
  fd.append('CollegeType', academic.collegeType || '');
  fd.append('ExpectedCollegeFees', String(academic.expectedCollegeFees ?? 0));
  fd.append('TotalEducationalExpenses', String(academic.totalEducationalExpenses ?? 0));

  // Account Details
  fd.append('AccountHolderName', bank.accountHolderName || '');
  fd.append('BankAccountNumber', bank.bankAccountNumber || '');
  fd.append('BankName', bank.bankName || '');
  fd.append('IFSCCode', bank.ifscCode || '');
  fd.append('BankBranchName', bank.bankBranchName || '');
  fd.append('ParentsBankBalance', String(bank.parentsBankBalance ?? 0));

  // File fields
  appendFileToFormData(fd, 'LatestMarksheetFile', documents.latestMarksheetFile);
  appendFileToFormData(fd, 'StudentPassbookFile', documents.studentPassbookFile);
  appendFileToFormData(fd, 'StudentSelfieFile', documents.studentSelfieFile);
  appendFileToFormData(fd, 'CollegeFrontPhotoFile', documents.collegeFrontPhotoFile);
  appendFileToFormData(fd, 'FeesReceiptPath', documents.feesReceiptFile);
  appendFileToFormData(fd, 'FeesReceipt', documents.feesReceiptFile);
  appendFileToFormData(fd, 'ThankingVolunteerLetterPath', documents.thankingVolunteerLetterFile);
  appendFileToFormData(fd, 'ThankingVolunteerLetter', documents.thankingVolunteerLetterFile);
  appendFileToFormData(fd, 'ThankingDonarLetterPath', documents.thankingDonorLetterFile);
  appendFileToFormData(fd, 'ThankingDonorLetterPath', documents.thankingDonorLetterFile);
  appendFileToFormData(fd, 'ThankingLetter', documents.thankingDonorLetterFile);
  appendFileToFormData(fd, 'ThankingVideoFile', documents.thankingVideoFile);
  appendFileToFormData(fd, 'ThankingVideo', documents.thankingVideoFile);

  return fd;
}
