/**
 * Shared Approval API Contract Types
 *
 * Used by Professional, Semi Professional, and Payana approval screens.
 * Each program's raw API response is mapped to the common ApprovalStudent
 * interface by its respective API client.
 *
 * Contracts:
 *   Professional:     /api/new-professional-approval (NewProfessionalApplication)
 *   Semi Professional: /api/semi-professional-student-approval (NewSemiProfessionalApplication)
 *   Payana:           /api/payana-student-grid (PayanaStudents)
 */

/** Common approval status values */
export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | string;

/**
 * Normalized student shape used by the generic approval screen.
 * Each program's API client maps its raw DTO to this interface.
 */
export interface ApprovalStudent {
  id: number;
  studentName: string;
  email: string | null;
  contactNumber: string | null;
  district: string | null;
  approvalStatus: ApprovalStatus;
  remark: string | null;
  /** Program-specific info rows for the card body */
  infoRows: { label: string; value: string | null }[];
}

/** Generic list response wrapper used by all 3 programs */
export interface ApprovalListResponse<T> {
  success: boolean;
  count: number;
  data: T[];
}

/** Generic approve/reject response (varies by program) */
export interface ApprovalMutationResponse {
  success: boolean;
  message: string;
  [key: string]: unknown;
}

// ── Raw DTOs (match backend JSON exactly) ──────────────────────────

/** Raw row from GET /api/new-professional-approval/list */
export interface RawProfessionalApprovalStudent {
  ApplicationID: number;
  StudentName: string;
  Email: string | null;
  DOB: string | null;
  ContactNumber: string | null;
  AlternateNumber: string | null;
  ResidentialAddress: string | null;
  DistrictName: string | null;
  OtherDistrict: string | null;
  GenderName: string | null;
  CategoryName: string | null;
  AreaTypeName: string | null;
  HouseTypeName: string | null;
  FatherName: string | null;
  MotherName: string | null;
  FatherOccupation: string | null;
  MotherOccupation: string | null;
  FamilyMembers: number | null;
  MonthlyRent?: number | string | null;
  FamilyIncome: number | null;
  PUPercentage: number | null;
  CETRank: string | null;
  NEETRank: string | null;
  CourseApplying: string | null;
  CourseStream: string | null;
  GoogleMapLink?: string | null;
  StudentSelfiePath?: string | null;
  CETNEETRankSheetPath?: string | null;
  DwellingUnitPhotoPath?: string | null;
  MarksSheet12Path?: string | null;
  RequestLetterPath?: string | null;
  HouseVideoPath?: string | null;
  ElectricityBillPath?: string | null;
  IncomeCertificatePath?: string | null;
  RationCardPath?: string | null;
  Status: boolean | null;
  ApproveStatus: ApprovalStatus;
  Remark: string | null;
  CreatedDate: string | null;
}

/** Raw row from GET /api/semi-professional-student-approval/list */
export interface RawSemiProfessionalApprovalStudent {
  ApplicationID: number;
  StudentName: string;
  Email: string | null;
  DOB: string | null;
  ContactNumber: string | null;
  AlternateNumber: string | null;
  ResidentialAddress: string | null;
  DistrictName: string | null;
  OtherDistrict: string | null;
  GenderName: string | null;
  CategoryName: string | null;
  AreaTypeName: string | null;
  HouseTypeName: string | null;
  FatherName: string | null;
  MotherName: string | null;
  FatherOccupation: string | null;
  MotherOccupation: string | null;
  FamilyMembers: number | null;
  MonthlyRent?: number | null;
  FamilyIncome: number | null;
  PUPercentage: number | null;
  CETRank: string | null;
  PTRank: string | null;
  CourseApplying: string | null;
  CourseStream: string | null;
  GoogleMapLink?: string | null;
  StudentSelfiePath?: string | null;
  CETNEETRankSheetPath?: string | null;
  CETRankSheetPath?: string | null;
  PTRankSheetPath?: string | null;
  DwellingUnitPhotoPath?: string | null;
  MarksSheet12Path?: string | null;
  RequestLetterPath?: string | null;
  HouseVideoPath?: string | null;
  ElectricityBillPath?: string | null;
  IncomeCertificatePath?: string | null;
  RationCardPath?: string | null;
  Status: boolean | null;
  ApproveStatus: ApprovalStatus;
  Remark: string | null;
  CreatedDate: string | null;
}

/** Raw row from GET /api/semi-professional-student-approval/import-grid */
export interface RawSemiProfessionalImportedStudent {
  ImportID: number;
  Timestamp?: string | null;
  EmailAddress?: string | null;
  StudentName: string | null;
  DateOfBirth?: string | null;
  ResidentialAddress?: string | null;
  HomeAddressGoogleMapLink?: string | null;
  Place?: string | null;
  District?: string | null;
  ContactNumber?: string | null;
  AlternateNumber?: string | null;
  Gender?: string | null;
  CasteCategory?: string | null;
  FatherName?: string | null;
  MotherName?: string | null;
  FatherOccupation?: string | null;
  MotherOccupation?: string | null;
  TotalFamilyMembers?: string | number | null;
  HouseType?: string | null;
  MonthlyRent?: string | number | null;
  FamilyIncomeMonthly?: string | number | null;
  SecuredPercentage12th?: string | number | null;
  CETRank?: string | null;
  PracticalTestRank?: string | null;
  CourseApplying?: string | null;
  CourseStream?: string | null;
  StudentSelfiePath?: string | null;
  CETRankSheetPath?: string | null;
  DwellingUnitPhotographPath?: string | null;
  MarksSheet12thPath?: string | null;
  HouseVideoPath?: string | null;
  ElectricityBillPath?: string | null;
  IncomeCertificatePath?: string | null;
  RationCardPath?: string | null;
  ImportedDate?: string | null;
  Approve?: ApprovalStatus | null;
  Remarks?: string | null;
}

/** Raw row from GET /api/payana-student-grid/list and GET /api/payana-student-grid/{id} */
export interface RawPayanaApprovalStudent {
  StudentID: number;
  StudentName: string;
  DateOfBirth: string | null;
  ContactNumber: string | null;
  AlternateNumber: string | null;
  Email: string | null;
  AreaTypeID?: number | null;
  AreaTypeName: string | null;
  Address: string | null;
  CurrentAddress: string | null;
  DistrictID?: number | null;
  DistrictName: string | null;
  OtherDistrict: string | null;
  Taluka: string | null;
  PinCode: string | null;
  FatherName: string | null;
  MotherName: string | null;
  FatherOccupationID?: number | null;
  MotherOccupationID?: number | null;
  FatherOccupationName: string | null;
  MotherOccupationName: string | null;
  FamilyMembers: number | null;
  MonthlyRent?: number | string | null;
  FamilyIncome: number | null;
  CasteCategoryID?: number | null;
  CategoryName: string | null;
  CollegeName: string | null;
  CollegeTypeID?: number | null;
  CollegeTypeName: string | null;
  CollegeContactNumber: string | null;
  CourseSA: string | null;
  CourseStream: string | null;
  AnnualFees: number | null;
  TotalExpenses: number | null;
  ReferenceSourceOther?: string | null;
  StudentAchievement: string | null;
  SecuredPercentage: number | string | null;
  AccountHolderName?: string | null;
  BankAccountNumber?: string | null;
  IFSCCode?: string | null;
  BankName?: string | null;
  BranchName?: string | null;
  StudentPhotoPath?: string | null;
  MarksCardPath?: string | null;
  BankPassbookPath?: string | null;
  AadharPath?: string | null;
  HousePhotoPath?: string | null;
  ParentsBankBalance?: number | null;
  HouseVisitLink?: string | null;
  ApproveStatus: ApprovalStatus;
  Remark: string | null;
}

/** Raw row from GET /api/payana-student-grid/imported/list and imported/{id} */
export interface RawPayanaImportedStudent {
  ImportID: number;
  Timestamp?: string | null;
  EmailAddress?: string | null;
  District?: string | null;
  Taluk?: string | null;
  StudentName: string | null;
  ResidentialAddress?: string | null;
  CurrentAddress?: string | null;
  DateOfBirth?: string | null;
  WhatsAppNumber?: string | null;
  AlternateNumber?: string | null;
  EmailId?: string | null;
  Place?: string | null;
  Caste?: string | null;
  FatherOccupation?: string | null;
  MotherOccupation?: string | null;
  FamilyAnnualIncome?: string | number | null;
  ParentsBankBalance?: string | number | null;
  CollegeNameSchoolName?: string | null;
  CollegeSchoolType?: string | null;
  CollegeContactNumber?: string | null;
  CourseStudyingApplying?: string | null;
  CourseStream?: string | null;
  AnnualCollegeSchoolFees?: string | number | null;
  TotalEducationalExpenses?: string | number | null;
  StudentAchievement?: string | null;
  SecuredPercentage?: string | number | null;
  AccountHolderName?: string | null;
  BankAccountNumber?: string | null;
  IFSCCode?: string | null;
  BankName?: string | null;
  BankBranchName?: string | null;
  LatestMarkSheetPath?: string | null;
  StudentBankPassbookPath?: string | null;
  StudentSelfiePhotoPath?: string | null;
  DwellingUnitPhotoPath?: string | null;
  StudentAadharCardPath?: string | null;
  FeesReceiptPath?: string | null;
  Approve?: ApprovalStatus | null;
  Remarks?: string | null;
}

/** Response returned by POST /api/payana-student-grid/import */
export interface PayanaExcelImportResponse extends ApprovalMutationResponse {
  insertedCount?: number;
  failedCount?: number;
  errors?: string[];
}
