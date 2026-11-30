/**
 * Payana Renewal Form Mapper
 * Converts unified / step form state to the backend multipart contract for:
 * POST /PayanaRenewal/CreatePayanaRenewal (/payana-renewal/create)
 */

import { appendFileToFormData } from '@/submission/attachFiles';
import '@/utils/polyfillFormData';

export function renewalPayanaMapper(formData: any): FormData {
  const fd = new FormData();

  const isUnified = Boolean(
    formData &&
      (formData.personal ||
        formData.family ||
        formData.academic ||
        formData.camp ||
        formData.bank ||
        formData.documents)
  );

  const personal = isUnified ? formData.personal || {} : formData || {};
  const family = isUnified ? formData.family || {} : formData || {};
  const academic = isUnified ? formData.academic || {} : formData || {};
  const camp = isUnified ? formData.camp || {} : formData || {};
  const bank = isUnified ? formData.bank || {} : formData || {};
  const documents = isUnified ? formData.documents || {} : formData || {};

  // Text fields
  fd.append('EmailId', personal.emailId || '');
  fd.append('District', personal.district || '');
  fd.append('OtherDistrict', personal.otherDistrict || '');
  fd.append('Taluk', personal.taluk || '');
  fd.append('PayanaId', personal.payanaId || '');
  fd.append('StudentName', personal.studentName || '');
  fd.append('DateOfBirth', personal.dateOfBirth || '');
  fd.append('ResidentialAddress', personal.residentialAddress || '');
  fd.append('CurrentAddress', personal.currentAddress || '');
  fd.append('PrimaryNumber', personal.primaryNumber || '');
  fd.append('AlternateNumber', personal.alternateNumber || '');
  fd.append('Place', personal.place || '');
  fd.append('Caste', personal.caste || '');

  // Family & College
  fd.append('FatherOccupation', family.fatherOccupation || '');
  fd.append('MotherOccupation', family.motherOccupation || '');
  fd.append('OtherOccupation', family.otherOccupation || '');
  fd.append('FamilyIncome', String(family.familyIncome ?? ''));
  fd.append('BankBalance', String(family.bankBalance ?? ''));
  fd.append('CollegeName', family.collegeName || '');
  fd.append('CollegeType', family.collegeType || '');
  fd.append('CollegeContact', family.collegeContact || '');

  // Academic Details
  fd.append('CourseS', academic.courseS || '');
  fd.append('CourseStream', academic.courseStream || '');
  fd.append('AnnualFees', String(academic.annualFees ?? ''));
  fd.append('TotalExpenses', String(academic.totalExpenses ?? ''));
  fd.append('ScholarshipAmount', String(academic.scholarshipAmount ?? ''));
  fd.append('DonorName', academic.donorName || '');
  fd.append('LettersWritten', String(academic.lettersWritten ?? ''));
  fd.append('Achievement', academic.achievement || '');
  fd.append('Percentage', String(academic.percentage ?? ''));
  if (academic.cetNeetRank !== undefined && academic.cetNeetRank !== null && academic.cetNeetRank !== '') {
    fd.append('CET_NEET_Rank', String(academic.cetNeetRank));
  }

  // Camp Details
  fd.append('InvitedToCamp', camp.invitedToCamp || 'No');
  fd.append('AttendedCamp', camp.attendedCamp || 'No');
  fd.append('CampCount', String(camp.campCount ?? 0));
  fd.append('CampPlace', camp.campPlace || '');
  fd.append('VDSSAttended', camp.vdssAttended || 'No');
  fd.append('VDSS_Topics', camp.vdss_Topics || '');

  // Bank Details
  fd.append('AccountHolder', bank.accountHolder || '');
  fd.append('AccountNumber', bank.accountNumber || '');
  fd.append('IFSC', bank.ifsc || '');
  fd.append('BankName', bank.bankName || '');
  fd.append('Branch', bank.branch || '');

  // File fields
  appendFileToFormData(fd, 'MarksheetFile', documents.marksheetFile);
  appendFileToFormData(fd, 'FeesReceiptFile', documents.feesReceiptFile);
  appendFileToFormData(fd, 'FeesReceipt', documents.feesReceiptFile);
  appendFileToFormData(fd, 'PassbookFile', documents.passbookFile);
  appendFileToFormData(fd, 'SelfieFile', documents.selfieFile);
  appendFileToFormData(fd, 'AadhaarFile', documents.aadhaarFile);
  appendFileToFormData(fd, 'ThankingLetter', documents.thankingLetterFile);
  appendFileToFormData(fd, 'CET_NEET_RankSheetPath', documents.cetNeetRankSheetFile);

  return fd;
}
