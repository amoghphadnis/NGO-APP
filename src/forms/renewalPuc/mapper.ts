/**
 * Renewal PUC Form Mapper
 * Converts unified / step form state to the backend multipart contract for:
 * POST /RenewalPUC/CreateRenewal (/renewalpuc/create)
 */

import { appendFileToFormData } from '@/submission/attachFiles';
import '@/utils/polyfillFormData';

export function renewalPucMapper(formData: any): FormData {
  const fd = new FormData();

  const isUnified = Boolean(formData && (formData.personal || formData.academic || formData.camp || formData.bank || formData.documents));

  const personal = isUnified ? formData.personal || {} : formData || {};
  const academic = isUnified ? formData.academic || {} : formData || {};
  const camp = isUnified ? formData.camp || {} : formData || {};
  const bank = isUnified ? formData.bank || {} : formData || {};
  const documents = isUnified ? formData.documents || {} : formData || {};

  // Basic Information
  fd.append('Email', personal.email || '');
  fd.append('ApplicantName', personal.applicantName || '');
  fd.append('VPID', personal.vpid || '');
  fd.append('WhatsApp', personal.whatsApp || '');
  fd.append('AlternateNumber', personal.alternateNumber || '');
  fd.append('District', String(personal.district || ''));
  fd.append('Taluk', personal.taluk || '');
  fd.append('Address', personal.address || '');
  fd.append('CurrentAddress', personal.currentAddress || '');
  fd.append('OtherDistrict', personal.otherDistrict || '');
  fd.append('Gender', personal.gender || '');
  fd.append('DOB', personal.dob || '');

  // Academic Details
  fd.append('LatestResult', academic.latestResult || '');
  fd.append('ScholarshipAmount', String(academic.scholarshipAmount ?? 0));
  fd.append('DonorName', academic.donorName || '');
  fd.append('LettersCount', String(academic.lettersCount ?? 0));
  fd.append('Course', academic.course || '');
  fd.append('CourseYear', academic.courseYear || '');
  fd.append('CourseStream', academic.courseStream || '');
  fd.append('CollegeName', academic.collegeName || '');
  fd.append('CollegeContact', academic.collegeContact || '');
  fd.append('CollegeType', academic.collegeType || '');
  fd.append('CollegeFees', String(academic.collegeFees ?? 0));
  fd.append('TotalExpenses', String(academic.totalExpenses ?? 0));
  fd.append('Achievements', academic.achievements || '');

  // Residential Bridge Camp Details
  fd.append('InvitedToCamp', camp.invitedToCamp || 'No');
  fd.append('AttendedCamp', camp.attendedCamp || 'No');
  fd.append('CampCount', String(camp.campCount ?? 0));
  fd.append('CampPlace', camp.campPlace || '');
  fd.append('VDSSAttended', camp.vdssAttended || 'No');
  fd.append('VDSS_Topics', camp.vdss_Topics || '');

  // Account Details
  fd.append('AccountHolderName', bank.accountHolderName || '');
  fd.append('AccountNumber', bank.accountNumber || '');
  fd.append('IFSC', bank.ifsc || '');
  fd.append('BankName', bank.bankName || '');
  fd.append('BranchName', bank.branchName || '');
  fd.append('ParentBankBalance', String(bank.parentBankBalance ?? 0));

  // Documents
  appendFileToFormData(fd, 'Marksheet', documents.marksheet);
  if (Array.isArray(documents.thankingLetters)) {
    documents.thankingLetters.forEach((doc: any) =>
      appendFileToFormData(fd, 'ThankingLetter', doc)
    );
  }
  if (documents.thankingLetter) {
    appendFileToFormData(fd, 'ThankingLetter', documents.thankingLetter);
  }
  appendFileToFormData(fd, 'Passbook', documents.passbook);
  appendFileToFormData(fd, 'Photo', documents.photo);
  appendFileToFormData(fd, 'ThankingVideo', documents.thankingVideo);
  appendFileToFormData(fd, 'FeesReceipt', documents.feesReceipt);
  appendFileToFormData(fd, 'FeesReceiptPath', documents.feesReceipt);
  appendFileToFormData(fd, 'ThankingVolunteerLetterPath', documents.thankingVolunteerLetter);
  appendFileToFormData(fd, 'ThankingVolunteerLetter', documents.thankingVolunteerLetter);

  return fd;
}
