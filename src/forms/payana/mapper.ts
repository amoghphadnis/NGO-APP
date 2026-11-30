/**
 * Payana Form Mapper
 * Converts Payana form state to the backend API contract
 * POST /api/payana-students/create (multipart/form-data)
 */

import { appendFileToFormData } from '@/submission/attachFiles';
import { PayanaFormValues } from '@/validation/payanaSchemas';
import dayjs from 'dayjs';

/**
 * Maps form document keys to API multipart file field names.
 * Field names follow the controller exactly (case-sensitive lookup on the server side
 * is not guaranteed, so we match the documented spelling).
 */
export const PAYANA_FILE_MAPPINGS = {
  latestMarksCard: 'latestmarkscard',
  studentPassbookFP: 'studentpassbookFP',
  studentPhoto: 'StudentPhoto',
  dwellingUnit: 'dwellingunit',
  aadhaarCard: 'adharcard',
} as const;

export type PayanaDocumentKey = keyof typeof PAYANA_FILE_MAPPINGS;

function formatDate(date: string): string {
  return dayjs(date).format('YYYY-MM-DD');
}

function toString(value: string | number | boolean | undefined | null): string {
  if (value === undefined || value === null) {
    return '';
  }
  return String(value);
}

function appendIfPresent(fd: FormData, key: string, value: string | number | undefined | null): void {
  if (value === undefined || value === null || value === '') {
    return;
  }
  fd.append(key, toString(value));
}

/**
 * Maps Payana form data to the multipart contract.
 * Required by controller: StudentName, ContactNumber, Email.
 * All other fields are optional; missing ints become 0 / null server-side.
 */
export function payanaMapper(formData: any): FormData {
  const fd = new FormData();

  const personal = formData.personal || {};
  const contact = formData.contact || {};
  const address = formData.address || {};
  const family = formData.family || {};
  const category = formData.category || {};
  const academic = formData.academic || {};
  const bank = formData.bank || {};
  const documents = formData.documents || {};
  const agreement = formData.agreement || {};

  // Personal
  const studentName = personal.studentName ?? personal.StudentName ?? '';
  fd.append('StudentName', toString(studentName));

  const dob = personal.dateOfBirth ?? personal.DateOfBirth;
  if (dob) {
    fd.append('DateOfBirth', formatDate(dob));
  }
  appendIfPresent(fd, 'GenderID', personal.genderID ?? personal.GenderID ?? 0);

  // Contact
  const contactNumber = contact.contactNumber ?? personal.contactNumber ?? personal.ContactNumber ?? '';
  fd.append('ContactNumber', toString(contactNumber));
  appendIfPresent(fd, 'AlternateNumber', contact.alternateNumber ?? personal.alternateNumber ?? personal.AlternateNumber);
  const email = contact.email ?? personal.email ?? personal.Email ?? '';
  fd.append('Email', toString(email));

  // Address
  appendIfPresent(fd, 'RAddress', address.residentialAddress ?? personal.residentialAddress ?? personal.ResidentialAddress);
  appendIfPresent(fd, 'CAddress', address.currentAddress ?? personal.currentAddress ?? personal.CurrentAddress);
  appendIfPresent(fd, 'Taluka', address.taluka ?? personal.taluka ?? personal.Taluka);
  appendIfPresent(fd, 'DistrictID', address.districtID ?? personal.districtID ?? personal.DistrictID);
  fd.append('OtherDistrict', address.otherDistrict ?? personal.otherDistrict ?? '');
  appendIfPresent(fd, 'PinCode', address.pincode ?? personal.pincode ?? personal.PinCode);
  appendIfPresent(fd, 'AreaTypeID', address.placeID ?? personal.placeID ?? personal.PlaceID);

  // Category
  appendIfPresent(fd, 'CasteCategoryID', category.casteCategoryID ?? family.casteCategoryID ?? family.CasteCategoryID ?? personal.casteCategoryID);
  appendIfPresent(fd, 'HouseTypeID', category.houseTypeID ?? family.houseTypeID);

  // Family
  appendIfPresent(fd, 'FatherName', family.fatherName ?? family.FatherName);
  appendIfPresent(fd, 'MotherName', family.motherName ?? family.MotherName);
  appendIfPresent(fd, 'FatherOccupationID', family.fatherOccupationID ?? family.FatherOccupationID);
  appendIfPresent(fd, 'MotherOccupationID', family.motherOccupationID ?? family.MotherOccupationID);
  appendIfPresent(fd, 'FamilyMembers', family.familyMembers ?? family.FamilyMembers);
  appendIfPresent(fd, 'FamilyIncome', family.familyIncome ?? family.FamilyIncome);
  appendIfPresent(fd, 'ParentBank', family.parentBank ?? family.ParentBank);

  // Academic
  appendIfPresent(fd, 'CourseID', academic.courseID ?? academic.CourseID);
  appendIfPresent(fd, 'CollegeName', academic.collegeName ?? academic.CollegeName);
  appendIfPresent(fd, 'CollegeTypeID', academic.collegeTypeID ?? academic.CollegeTypeID);
  appendIfPresent(fd, 'CollegeCNumber', academic.collegeCNumber ?? academic.CollegeCNumber);
  appendIfPresent(fd, 'CourseSA', academic.courseSA ?? academic.CourseSA);
  appendIfPresent(fd, 'CourseStream', academic.courseStream ?? academic.CourseStream);
  appendIfPresent(fd, 'AnnualFees', academic.annualFees ?? academic.AnnualFees);
  appendIfPresent(fd, 'TotalExpenses', academic.totalExpenses ?? academic.TotalExpenses);
  appendIfPresent(fd, 'ReferenceSourceOther', academic.reference ?? academic.ReferenceSourceOther);
  appendIfPresent(fd, 'StudentAchivements', academic.studentAchievements ?? academic.StudentAchivements);
  appendIfPresent(fd, 'securedPercentage', academic.securedPercentage ?? academic.SecuredPercentage);

  // Bank
  appendIfPresent(fd, 'AccountHolderName', bank.accountHolderName ?? bank.AccountHolderName);
  appendIfPresent(fd, 'bankaccountno', bank.bankAccountNo ?? bank.BankAccountNo ?? bank.accountNumber ?? bank.AccountNumber);
  appendIfPresent(fd, 'ifsccode', bank.ifscCode ?? bank.IFSCCode);
  appendIfPresent(fd, 'bankname', bank.bankName ?? bank.BankName);
  appendIfPresent(fd, 'branchname', bank.branchName ?? bank.BranchName);

  // Misc
  appendIfPresent(fd, 'HouseVisitLink', documents.houseVisitLink ?? documents.HouseVisitLink);
  fd.append('IsAgreed', toString(agreement.isAgreed ?? true));

  // Files (all optional per contract)
  (Object.keys(PAYANA_FILE_MAPPINGS) as PayanaDocumentKey[]).forEach((formKey) => {
    const apiKey = PAYANA_FILE_MAPPINGS[formKey];
    const doc = documents?.[formKey];
    const file = doc && typeof doc === 'object' && 'file' in doc ? (doc as { file?: unknown }).file : doc;
    if (file && typeof file === 'object' && 'uri' in (file as any)) {
      appendFileToFormData(fd, apiKey, file);
    } else {
      console.log(`[payanaMapper] Missing file: ${formKey} (API: ${apiKey})`);
    }
  });

  return fd;
}
