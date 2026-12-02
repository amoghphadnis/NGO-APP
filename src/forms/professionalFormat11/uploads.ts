/**
 * Professional Format 1.1 Upload Rules
 * 15 documents from website form:
 * 14 mandatory + 1 optional (College ID Card)
 */

import { PROFESSIONAL_FORMAT11_FILE_KEYS } from './fileKeys';

export interface UploadRule {
  key: string;
  label: string;
  required: boolean;
  maxSize: number;
  acceptedTypes: string[];
  helperText?: string;
}

export const PROFESSIONAL_FORMAT11_UPLOAD_RULES: UploadRule[] = [
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.PUC_MARKS_CARD,
    label: 'PUC-II Marks Card',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'Clear copy of PUC-II marks card',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.INCOME_CERTIFICATE,
    label: 'Income Certificate',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'Valid family income certificate copy',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.RATION_CARD,
    label: 'Ration Card (Both Sides)',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'Clear scan of ration card both sides',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.ELECTRICITY_BILL,
    label: 'Latest Electricity Bill',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'Recent domestic electricity bill',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.COLLEGE_ID,
    label: 'College ID Card (If Available)',
    required: false,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'College student identity card (optional)',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.ADMISSION_PROOF,
    label: 'Admission Proof / Admission Form',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'Official admission allotment order or form',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.FEE_RECEIPTS,
    label: 'College Fee Receipt(s)',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'College fee payment receipt(s)',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.EXPENDITURE_CERTIFICATE,
    label: 'Expenditure Certificate from College',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'Estimated expenditure certificate issued by college',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.STUDENT_PHOTO,
    label: 'Recent Passport Size Student Photograph',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
    helperText: 'Clear frontal passport size photo',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.PHOTO_IN_FRONT_OF_COLLEGE,
    label: 'Student Photograph in Front of College',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
    helperText: 'Student standing in front of enrolled college',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.DWELLING_UNIT_PHOTO,
    label: 'Dwelling Unit / Family Photo in Front of House',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
    helperText: 'Family members in front of residence',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.CET_NEET_RANK_SHEET,
    label: 'CET / NEET Rank Sheet (If Applicable)',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'Official score/rank card copy',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.BANK_PASSBOOK,
    label: "Student's Bank Passbook (First Page)",
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'Passbook page showing account number & IFSC',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.AADHAAR_CARD,
    label: 'Aadhaar Card (Both Sides)',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'Student Aadhaar card front and back copy',
  },
  {
    key: PROFESSIONAL_FORMAT11_FILE_KEYS.SELF_DECLARATION_LETTER,
    label: 'Handwritten Self Declaration Letter',
    required: true,
    maxSize: 50 * 1024 * 1024,
    acceptedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],
    helperText: 'Handwritten signed declaration letter as per format',
  },
];
