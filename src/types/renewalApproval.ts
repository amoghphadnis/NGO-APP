/**
 * Renewal Approval & Edit API Contract Types
 *
 * Contracts:
 *   - PUC Renewal:          /api/renewalpuc/*, /api/renewal-puc/*
 *   - Professional Renewal: /api/professional-renewal1/*, /api/edit-professional-renewal/*
 *   - Payana Renewal:       /api/payana-renewal/*
 */

import { ApprovalStatus } from '@/types/approval';

// ── Renewal PUC (/api/renewalpuc/list & /import-grid) ──────────────────────

export interface RawRenewalPucStudent {
  Id: number;
  ApplicantName: string | null;
  Email: string | null;
  VPID: string | null;
  WhatsApp: string | null;
  AlternateNumber: string | null;
  District: number | null;
  DistrictName: string | null;
  OtherDistrict?: string | null;
  Taluk: string | null;
  Address: string | null;
  CurrentAddress?: string | null;
  Gender: string | null;
  DOB: string | null;
  LatestResult: string | null;
  ScholarshipAmount: number | string | null;
  DonorName: string | null;
  LettersCount: number | string | null;
  Course: string | null;
  CourseYear: string | null;
  CourseStream: string | null;
  CollegeName: string | null;
  CollegeContact: string | null;
  CollegeType: string | null;
  CollegeFees: number | string | null;
  TotalExpenses: number | string | null;
  Achievements: string | null;
  InvitedToCamp: string | null;
  AttendedCamp: string | null;
  CampCount: string | number | null;
  CampPlace: string | null;
  CampDate: string | null;
  VDSSAttended: string | null;
  VDSS_Topics: string | null;
  AccountHolderName: string | null;
  AccountNumber: string | null;
  IFSC: string | null;
  BankName: string | null;
  BranchName: string | null;
  ParentBankBalance: number | string | null;
  MarksheetPath?: string | null;
  ThankingLetterPath?: string | null;
  ThankingVolunteerLetterPath?: string | null;
  PassbookPath?: string | null;
  PhotoPath?: string | null;
  FeesReceiptPath?: string | null;
  ThankingVideoPath?: string | null;
  HouseVisitLink?: string | null;
  Remark: string | null;
  ApproveStatus: ApprovalStatus | null;
}

export interface RawRenewalPucImportedStudent {
  ImportID: number;
  Timestamp?: string | null;
  EmailAddress?: string | null;
  ApplicantName?: string | null;
  VPIDNumber?: string | null;
  WhatsAppNumber?: string | null;
  AlternateNumber?: string | null;
  District?: string | null;
  Taluk?: string | null;
  ResidentialAddress?: string | null;
  Gender?: string | null;
  DateOfBirth?: string | null;
  LatestResultSemesterResult?: string | null;
  TotalScholarshipReceivedLastYear?: string | number | null;
  LastYearDonorName?: string | null;
  LettersWrittenToDonorLastYear?: string | number | null;
  CourseStudyingApplying?: string | null;
  CurrentCourseYear?: string | null;
  CourseStream?: string | null;
  CollegeName?: string | null;
  CollegeContactNumber?: string | null;
  CollegeType?: string | null;
  ExpectedCollegeFees?: string | number | null;
  TotalEducationalExpenses?: string | number | null;
  Achievements?: string | null;
  InvitedToCamp?: string | null;
  AttendedCamp?: string | null;
  NumberOfCampsAttended?: string | number | null;
  CampPlace?: string | null;
  CampDate?: string | null;
  AttendedVDSSSession?: string | null;
  VDSSSessionTopics?: string | null;
  AccountHolderName?: string | null;
  BankAccountNumber?: string | null;
  IFSCCode?: string | null;
  BankName?: string | null;
  BranchName?: string | null;
  ParentsBankBalance?: string | number | null;
  LatestMarksheetPath?: string | null;
  ThankingLetterDonorPath?: string | null;
  ThankingLetterVolunteerPath?: string | null;
  StudentBankPassbookPath?: string | null;
  ImportedDate?: string | null;
  Approve?: ApprovalStatus | null;
  Remarks?: string | null;
}

export interface RenewalPucDistrictOption {
  DistrictID: number;
  DistrictName: string;
}

export type RenewalPucEditFileField =
  | 'Marksheet'
  | 'Passbook'
  | 'Photo'
  | 'FeesReceiptPath'
  | 'ThankingVideo'
  | 'ThankingLetter';

export type RenewalPucUpdateFields = Partial<{
  Email: string;
  ApplicantName: string;
  VPID: string;
  WhatsApp: string;
  AlternateNumber: string;
  District: number;
  Taluk: string;
  Address: string;
  Gender: string;
  DOB: string;
  LatestResult: string;
  ScholarshipAmount: number | string;
  DonorName: string;
  LettersCount: number | string;
  Course: string;
  CourseYear: string;
  CourseStream: string;
  CollegeName: string;
  CollegeContact: string;
  CollegeType: string;
  CollegeFees: number | string;
  TotalExpenses: number | string;
  Achievements: string;
  InvitedToCamp: string;
  AttendedCamp: string;
  CampCount: string;
  CampPlace: string;
  CampDate: string;
  VDSSAttended: string;
  VDSS_Topics: string;
  AccountHolderName: string;
  AccountNumber: string;
  IFSC: string;
  BankName: string;
  BranchName: string;
  ParentBankBalance: number | string;
  HouseVisitLink: string;
}>;

// ── Renewal Professional (/api/professional-renewal1/list & /edit-professional-renewal) ─

export interface RawRenewalProfessionalStudent {
  PRId: number;
  ApplicantName: string | null;
  VPIDNumber: string | null;
  WhatsAppNumber: string | null;
  AlternateNumber: string | null;
  EmailID: string | null;
  District: string | null;
  OtherDistrict?: string | null;
  Taluk: string | null;
  ResidentialAddress: string | null;
  Gender: string | null;
  StudentAchievement: string | null;
  LatestResultPercentage: number | string | null;
  TotalScholarshipAmount: number | string | null;
  DonorName: string | null;
  LettersWrittenToDonor: number | string | null;
  CourseStudyingApplying: string | null;
  CurrentCourseYear: number | string | null;
  CourseStream: string | null;
  CollegeName: string | null;
  CollegeContactNumber: string | null;
  CollegeType: string | null;
  ExpectedCollegeFees: number | string | null;
  TotalEducationalExpenses: number | string | null;
  AccountHolderName: string | null;
  BankAccountNumber: string | null;
  BankName: string | null;
  IFSCCode: string | null;
  BankBranchName: string | null;
  ParentsBankBalance: number | string | null;
  LatestMarksheetFilePath?: string | null;
  StudentPassbookFilePath?: string | null;
  StudentSelfieFilePath?: string | null;
  CollegeFrontPhotoFilePath?: string | null;
  FeesReceiptPath?: string | null;
  ThankingVolunteerLetterPath?: string | null;
  ThankingDonarLetterPath?: string | null;
  ThankingVideoFilePath?: string | null;
  ParentsPassbookFilePath?: string | null;
  CreatedDate?: string | null;
  Remarks: string | null;
  ApproveStatus: ApprovalStatus | null;
}

export type RenewalProfessionalEditFileField =
  | 'LatestMarksheetFile'
  | 'StudentPassbookFile'
  | 'StudentSelfieFile'
  | 'CollegeFrontPhotoFile'
  | 'ThankingVideoFile'
  | 'ParentsPassbookFile'
  | 'FeesReceiptPath';

export type RenewalProfessionalUpdateFields = Partial<{
  ApplicantName: string;
  VPIDNumber: string;
  WhatsAppNumber: string;
  AlternateNumber: string;
  EmailID: string;
  District: string;
  Taluk: string;
  ResidentialAddress: string;
  Gender: string;
  StudentAchievement: string;
  LatestResultPercentage: number | string;
  TotalScholarshipAmount: number | string;
  DonorName: string;
  LettersWrittenToDonor: number | string;
  CourseStudyingApplying: string;
  CurrentCourseYear: number | string;
  CourseStream: string;
  CollegeName: string;
  CollegeContactNumber: string;
  CollegeType: string;
  ExpectedCollegeFees: number | string;
  TotalEducationalExpenses: number | string;
  AccountHolderName: string;
  BankAccountNumber: string;
  BankName: string;
  IFSCCode: string;
  BankBranchName: string;
  ParentsBankBalance: number | string;
}>;

// ── Renewal Payana (/api/payana-renewal/list & /import-grid) ───────────────

export interface RawRenewalPayanaStudent {
  PayanaRenewalId: number;
  EmailId: string | null;
  District: number | null;
  OtherDistrict?: string | null;
  Taluk: string | null;
  PayanaId: string | null;
  StudentName: string | null;
  DateOfBirth?: string | null;
  ResidentialAddress?: string | null;
  CurrentAddress?: string | null;
  PrimaryNumber: string | null;
  AlternateNumber?: string | null;
  Place?: number | string | null;
  Caste?: number | string | null;
  FatherOccupation?: string | null;
  MotherOccupation?: string | null;
  OtherOccupation?: string | null;
  FamilyIncome?: number | string | null;
  BankBalance?: number | string | null;
  CollegeName: string | null;
  CollegeType?: number | string | null;
  CollegeContact?: string | null;
  CourseS: string | null;
  CourseStream: string | null;
  AnnualFees?: number | string | null;
  TotalExpenses?: number | string | null;
  ScholarshipAmount?: number | string | null;
  DonorName?: string | null;
  LettersWritten?: number | string | null;
  Achievement?: string | null;
  Percentage?: number | string | null;
  CET_NEET_Rank?: string | null;
  InvitedToCamp?: string | null;
  AttendedCamp?: string | null;
  CampCount?: string | number | null;
  CampPlace?: string | null;
  VDSSAttended?: string | null;
  VDSS_Topics?: string | null;
  AccountHolder?: string | null;
  AccountNumber?: string | null;
  IFSC?: string | null;
  BankName?: string | null;
  Branch?: string | null;
  MarksheetFile?: string | null;
  FeesReceiptFile?: string | null;
  PassbookFile?: string | null;
  SelfieFile?: string | null;
  AadhaarFile?: string | null;
  ThankingLetter?: string | null;
  CET_NEET_RankSheetPath?: string | null;
  HouseVisitLink?: string | null;
  DistrictName: string | null;
  AreaTypeName?: string | null;
  CategoryName?: string | null;
  CollegeTypeName: string | null;
  ApproveStatus: ApprovalStatus | null;
  Remark: string | null;
}

export interface RawRenewalPayanaImportedStudent {
  ImportID: number;
  Timestamp?: string | null;
  EmailAddress?: string | null;
  District?: string | null;
  Taluk?: string | null;
  PayanaIDNumber?: string | null;
  StudentName?: string | null;
  ResidentialAddress?: string | null;
  CurrentAddress?: string | null;
  DateOfBirth?: string | null;
  PrimaryWhatsAppNumber?: string | null;
  AlternateNumber?: string | null;
  EmailId?: string | null;
  Place?: string | null;
  Caste?: string | null;
  FathersOccupation?: string | null;
  MothersOccupation?: string | null;
  FamilyAnnualIncome?: string | number | null;
  ParentsBankBalance?: string | number | null;
  CollegeName?: string | null;
  CollegeSchoolType?: string | null;
  CollegeContactNumber?: string | null;
  CourseStudying?: string | null;
  CourseStream?: string | null;
  AnnualCollegeSchoolFees?: string | number | null;
  TotalEducationalExpensesForTheYear?: string | number | null;
  TotalScholarshipAmountReceived202526?: string | number | null;
  DonorName?: string | null;
  HowManyLettersYouWroteToDonorInLastYear?: string | number | null;
  StudentAchievement202526?: string | null;
  SecuredPercentageAcademicYear202526?: string | number | null;
  AccountHolderNameAsPerPassbook?: string | null;
  BankAccountNumber?: string | null;
  IFSCCode?: string | null;
  BankName?: string | null;
  BankBranchName?: string | null;
  LatestMarkSheetSemesterResultPath?: string | null;
  FeesReceiptPath?: string | null;
  StudentBankPassbookFirstPagePath?: string | null;
  StudentLatestSelfiePhotoPath?: string | null;
  StudentAadharCardPhotoPath?: string | null;
  ImportedDate?: string | null;
  Approve?: ApprovalStatus | null;
  Remarks?: string | null;
}

export type RenewalPayanaEditFileField =
  | 'MarksheetFile'
  | 'FeesReceiptFile'
  | 'PassbookFile'
  | 'SelfieFile'
  | 'AadhaarFile';

export interface RenewalPayanaUpdateFields {
  EmailId?: string;
  District?: number | string;
  OtherDistrict?: string;
  Taluk?: string;
  PayanaId?: string;
  StudentName?: string;
  DateOfBirth?: string;
  ResidentialAddress?: string;
  CurrentAddress?: string;
  PrimaryNumber?: string;
  AlternateNumber?: string;
  Place?: number | string;
  Caste?: number | string;
  FatherOccupation?: string;
  MotherOccupation?: string;
  OtherOccupation?: string;
  FamilyIncome?: number;
  BankBalance?: number;
  CollegeName?: string;
  CollegeType?: number | string;
  CollegeContact?: string;
  CourseS?: string;
  CourseStream?: string;
  AnnualFees?: number;
  TotalExpenses?: number;
  ScholarshipAmount?: number;
  DonorName?: string;
  LettersWritten?: number;
  Achievement?: string;
  Percentage?: number;
  CET_NEET_Rank?: string;
  InvitedToCamp?: string;
  AttendedCamp?: string;
  CampCount?: number;
  CampPlace?: string;
  VDSSAttended?: string;
  VDSS_Topics?: string;
  AccountHolder?: string;
  AccountNumber?: string;
  IFSC?: string;
  BankName?: string;
  Branch?: string;
  HouseVisitLink?: string;
}

export interface RenewalPayanaEditOption {
  label: string;
  value: string | number;
}

export interface RenewalPayanaEditDropdowns {
  districts: RenewalPayanaEditOption[];
  areaTypes: RenewalPayanaEditOption[];
  castes: RenewalPayanaEditOption[];
  collegeTypes: RenewalPayanaEditOption[];
}
