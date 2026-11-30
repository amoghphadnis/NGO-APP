/**
 * Professional Format 1.1 Form File Keys
 * The 15 documents required by Format-1.1 New Professional Student Information Sheet
 */
export const PROFESSIONAL_FORMAT11_FILE_KEYS = {
  PUC_MARKS_CARD: 'PucMarksCard',
  INCOME_CERTIFICATE: 'IncomeCertificate',
  RATION_CARD: 'RationCard',
  ELECTRICITY_BILL: 'ElectricityBill',
  COLLEGE_ID: 'CollegeID',
  ADMISSION_PROOF: 'AdmissionProof',
  FEE_RECEIPTS: 'FeeReceipts',
  EXPENDITURE_CERTIFICATE: 'ExpenditureCertificate',
  STUDENT_PHOTO: 'StudentPhoto',
  PHOTO_IN_FRONT_OF_COLLEGE: 'PhotoInFrontOfCollege',
  DWELLING_UNIT_PHOTO: 'DwellingUnitPhoto',
  CET_NEET_RANK_SHEET: 'CetNeetRankSheet',
  BANK_PASSBOOK: 'BankPassbook',
  AADHAAR_CARD: 'AadhaarCard',
  SELF_DECLARATION_LETTER: 'SelfDeclarationLetter',
} as const;

export type ProfessionalFormat11FileKey =
  typeof PROFESSIONAL_FORMAT11_FILE_KEYS[keyof typeof PROFESSIONAL_FORMAT11_FILE_KEYS];
