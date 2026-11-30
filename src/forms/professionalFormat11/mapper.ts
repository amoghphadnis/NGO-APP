/**
 * Professional Format 1.1 Form Mapper (After Login)
 * Converts Format 1.1 form state to the multipart contract:
 * POST /api/students/professional/create
 */

import { appendFileToFormData } from '@/submission/attachFiles';
import dayjs from 'dayjs';
import { PROFESSIONAL_FORMAT11_FILE_KEYS } from './fileKeys';

function formatDate(date: string): string {
  return dayjs(date).format('YYYY-MM-DD');
}

function toString(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  return String(value);
}

function appendIfPresent(
  fd: FormData,
  key: string,
  value: string | number | undefined | null
): void {
  if (value === undefined || value === null || value === '') return;
  fd.append(key, toString(value));
}

export function professionalFormat11Mapper(formData: any): FormData {
  const fd = new FormData();

  const personal = formData.personal || {};
  const family = formData.family || {};
  const academic = formData.academic || {};
  const bank = formData.bank || {};
  const documents = formData.documents || {};

  // ── Personal & Contact ────────────────────────────────────────────────
  fd.append('StudentName', personal.StudentName || '');
  fd.append('Email', personal.Email || '');
  fd.append('ContactNumber', personal.ContactNumber || '');
  appendIfPresent(fd, 'AlternateNumber', personal.AlternateNumber);

  if (personal.DateOfBirth) {
    const formattedDob = formatDate(personal.DateOfBirth);
    fd.append('DateOfBirth', formattedDob);
    fd.append('DOB', formattedDob);
  }

  const genderVal = toString(personal.Gender || 0);
  fd.append('Gender', genderVal);
  fd.append('GenderID', genderVal);

  const casteVal = toString(personal.Caste || 0);
  fd.append('Caste', casteVal);
  fd.append('CasteCategoryID', casteVal);

  const districtVal = toString(personal.District || 0);
  fd.append('District', districtVal);
  fd.append('DistrictID', districtVal);

  fd.append('Taluk', personal.Taluk || '');
  fd.append('Taluka', personal.Taluk || '');

  const placeVal = toString(personal.Place || 0);
  fd.append('Place', placeVal);
  fd.append('PlaceID', placeVal);
  fd.append('AreaTypeID', placeVal);

  fd.append('Pincode', personal.Pincode || '');
  fd.append('PinCode', personal.Pincode || '');

  const addressVal = personal.ResidentialAddress || '';
  fd.append('Address', addressVal);
  fd.append('ResidentialAddress', addressVal);

  // ── Family ────────────────────────────────────────────────────────────
  const fatherOccVal = toString(family.FatherOccupation || 0);
  fd.append('FatherOccupation', fatherOccVal);
  fd.append('FatherOccupationID', fatherOccVal);

  const motherOccVal = toString(family.MotherOccupation || 0);
  fd.append('MotherOccupation', motherOccVal);
  fd.append('MotherOccupationID', motherOccVal);

  const familyMembersVal = toString(family.TotalFamilyMembers || 0);
  fd.append('TotalFamilyMembers', familyMembersVal);
  fd.append('FamilyMembers', familyMembersVal);

  const familyIncomeVal = toString(family.FamilyAnnualIncome || 0);
  fd.append('FamilyAnnualIncome', familyIncomeVal);
  fd.append('FamilyIncome', familyIncomeVal);

  fd.append('ParentsBankBalance', toString(family.ParentsBankBalance || 0));

  // ── Academic ──────────────────────────────────────────────────────────
  const percentageVal = toString(academic.SecuredPercentage || 0);
  fd.append('SecuredPercentage', percentageVal);
  fd.append('PUPercentage', percentageVal);

  appendIfPresent(fd, 'CetNeetRank', academic.CetNeetRank);
  appendIfPresent(fd, 'CETRank', academic.CetNeetRank);
  appendIfPresent(fd, 'NEETRank', academic.CetNeetRank);

  const courseVal = toString(academic.CourseJoined || 0);
  fd.append('CourseJoined', courseVal);
  fd.append('CourseID', courseVal);
  fd.append('CourseTypeID', courseVal);

  fd.append('CourseStream', academic.CourseStream || '');
  fd.append('CollegeName', academic.CollegeName || '');

  const collegeTypeVal = toString(academic.CollegeType || 0);
  fd.append('CollegeType', collegeTypeVal);
  fd.append('CollegeTypeID', collegeTypeVal);

  fd.append('CollegeFees', toString(academic.CollegeFees || 0));
  fd.append('CollegeContactNumber', academic.CollegeContactNumber || '');

  // ── Student Bank Details ──────────────────────────────────────────────
  fd.append('AccountHolderName', bank.AccountHolderName || '');
  fd.append('AccountNumber', bank.AccountNumber || '');
  fd.append('IFSCCode', bank.IFSCCode || '');
  fd.append('BankName', bank.BankName || '');
  fd.append('BranchName', bank.BranchName || '');

  // ── Document Uploads (15 keys) ─────────────────────────────────────────
  const fileKeys = [
    PROFESSIONAL_FORMAT11_FILE_KEYS.PUC_MARKS_CARD,
    PROFESSIONAL_FORMAT11_FILE_KEYS.INCOME_CERTIFICATE,
    PROFESSIONAL_FORMAT11_FILE_KEYS.RATION_CARD,
    PROFESSIONAL_FORMAT11_FILE_KEYS.ELECTRICITY_BILL,
    PROFESSIONAL_FORMAT11_FILE_KEYS.COLLEGE_ID,
    PROFESSIONAL_FORMAT11_FILE_KEYS.ADMISSION_PROOF,
    PROFESSIONAL_FORMAT11_FILE_KEYS.FEE_RECEIPTS,
    PROFESSIONAL_FORMAT11_FILE_KEYS.EXPENDITURE_CERTIFICATE,
    PROFESSIONAL_FORMAT11_FILE_KEYS.STUDENT_PHOTO,
    PROFESSIONAL_FORMAT11_FILE_KEYS.PHOTO_IN_FRONT_OF_COLLEGE,
    PROFESSIONAL_FORMAT11_FILE_KEYS.DWELLING_UNIT_PHOTO,
    PROFESSIONAL_FORMAT11_FILE_KEYS.CET_NEET_RANK_SHEET,
    PROFESSIONAL_FORMAT11_FILE_KEYS.BANK_PASSBOOK,
    PROFESSIONAL_FORMAT11_FILE_KEYS.AADHAAR_CARD,
    PROFESSIONAL_FORMAT11_FILE_KEYS.SELF_DECLARATION_LETTER,
  ];

  for (const key of fileKeys) {
    const doc = documents[key];
    const file = doc && typeof doc === 'object' && 'file' in doc ? (doc as any).file : undefined;
    if (file) {
      appendFileToFormData(fd, key, file);
      // Also append common backend aliases if applicable
      if (key === 'PucMarksCard') appendFileToFormData(fd, 'MarksSheet12', file);
      if (key === 'AdmissionProof') appendFileToFormData(fd, 'AdmissionForm', file);
      if (key === 'StudentPhoto') appendFileToFormData(fd, 'StudentSelfie', file);
      if (key === 'SelfDeclarationLetter') appendFileToFormData(fd, 'RequestLetter', file);
    } else {
      console.log(`[professionalFormat11Mapper] File not present: ${key}`);
    }
  }

  return fd;
}
