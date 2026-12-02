/**
 * New Student Registration Form Mapper
 * Converts newStudent form state to the backend API contract
 * POST /api/students/students/create (multipart/form-data)
 */

import { appendFileToFormData } from '@/submission/attachFiles';
import { NewStudentFormValues } from '@/validation/newStudentSchemas';
import dayjs from 'dayjs';

/**
 * Maps form document keys to API multipart file field names.
 * Field names match request.Files[...] lookups in VPStudentApiController.
 */
export const NEW_STUDENT_FILE_MAPPINGS = {
  sslcMarksCard: 'SSLCMarksCard',
  studentPhoto: 'StudentPhoto',
  electricityBill: 'ElectricityBill',
  rationCards: 'RationCards',
  incomeCertificate: 'IncomeCertificate',
  familyPhoto: 'FamilyPhoto',
  houseVideo: 'HouseVideo',
} as const;

export type NewStudentDocumentKey = keyof typeof NEW_STUDENT_FILE_MAPPINGS;

function formatDate(date: string): string {
  return dayjs(date).format('YYYY-MM-DD');
}

function toString(value: string | number | boolean | undefined | null): string {
  if (value === undefined || value === null) {
    return '';
  }
  return String(value);
}

/**
 * Maps newStudent form data to the multipart contract.
 * Field names match request[...] reads in VPStudentApiController.CreateStudent.
 */
export function newStudentMapper(formData: NewStudentFormValues): FormData {
  const fd = new FormData();

  // Personal
  fd.append('StudentName', formData.personal.studentName);
  if (formData.personal.dateOfBirth) {
    fd.append('DateOfBirth', formatDate(formData.personal.dateOfBirth));
  }
  fd.append('GenderID', toString(formData.personal.genderID));

  // Contact
  fd.append('ContactNumber', toString(formData.contact.contactNumber));
  fd.append('AlternateNumber', toString(formData.contact.alternateNumber));
  fd.append('Email', toString(formData.contact.email));

  // Address
  fd.append('Address', toString(formData.address.address));
  fd.append('Taluka', toString(formData.address.taluka));
  fd.append('PinCode', toString(formData.address.pincode));
  fd.append('DistrictID', toString(formData.address.districtID));
  fd.append('OtherDistrict', formData.address.districtID === 11 ? toString(formData.address.otherDistrict) : '');

  // Family
  fd.append('FatherName', toString(formData.family.fatherName));
  fd.append('MotherName', toString(formData.family.motherName));
  fd.append('FatherOccupationID', toString(formData.family.fatherOccupationID));
  fd.append('MotherOccupationID', toString(formData.family.motherOccupationID));
  fd.append('FamilyIncome', toString(formData.family.familyIncome));
  fd.append('FamilyMembers', toString(formData.family.familyMembers));

  // Category
  fd.append('CasteCategoryID', toString(formData.category.casteCategoryID));
  fd.append('AreaTypeID', toString(formData.category.areaTypeID));
  fd.append('HouseTypeID', toString(formData.category.houseTypeID));
  fd.append('MonthlyRent', toString(formData.category.monthlyRent || '0'));
  fd.append('ReferenceSourceID', toString(formData.category.referenceSourceID));
  fd.append('ReferenceSourceOther', toString(formData.category.referenceSourceOther));

  // Academic
  fd.append('CourseID', toString(formData.academic.courseID));
  fd.append('CollegeName', toString(formData.academic.collegeName));
  fd.append('CollegeTypeID', toString(formData.academic.collegeTypeID));
  fd.append('ExpectedFees', toString(formData.academic.expectedFees));
  fd.append('SecuredPercentage', toString(formData.academic.securedPercentage));
  fd.append('TotalMarks', toString(formData.academic.totalMarks || '0'));

  // Misc
  fd.append('HouseVisitLink', toString(formData.documents.houseVisitLink));

  // Files (all optional per contract)
  (Object.keys(NEW_STUDENT_FILE_MAPPINGS) as NewStudentDocumentKey[]).forEach((formKey) => {
    const apiKey = NEW_STUDENT_FILE_MAPPINGS[formKey];
    const doc = formData.documents?.[formKey];
    const file = doc && typeof doc === 'object' && 'file' in doc ? (doc as { file?: unknown }).file : undefined;
    if (file) {
      appendFileToFormData(fd, apiKey, file);
    } else {
      console.log(`[newStudentMapper] Missing file: ${formKey} (API: ${apiKey})`);
    }
  });

  return fd;
}
