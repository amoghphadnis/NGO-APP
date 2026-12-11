/**
 * PUC Student Approval Grid API Contract Types
 *
 * Controller: VP_StudentApprovalGridApiController
 * Base Route: /api/student-approval-grid
 *
 * Endpoints (12):
 *   1.  GET  /api/student-approval-grid/list
 *   2.  POST /api/student-approval-grid/approve/{id}              (body: { Remark })
 *   3.  POST /api/student-approval-grid/reject/{id}               (body: { Remark })
 *   4.  POST /api/student-approval-grid/delete/{id}
 *   5.  GET  /api/student-approval-grid/edit/{id}
 *   6.  GET  /api/student-approval-grid/genders
 *   7.  GET  /api/student-approval-grid/districts
 *   8.  GET  /api/student-approval-grid/areas
 *   9.  POST /api/student-approval-grid/import                    (multipart form-data: file)
 *   10. GET  /api/student-approval-grid/import-grid
 *   11. POST /api/student-approval-grid/import-grid/approve/{id}  (body: { Remark })
 *   12. POST /api/student-approval-grid/import-grid/reject/{id}   (body: { Remark })
 */

/** Student application approval status values from the approval grid */
export type StudentApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | string;

/** Normalized row returned by GET /api/student-approval-grid/list */
export interface PucApprovalStudent {
  StudentID: number;
  StudentName: string;
  DateOfBirth: string | null;
  GenderID: number;
  GenderName: string | null;
  ContactNumber: string | null;
  AlternateNumber: string | null;
  Email: string | null;
  Address: string | null;
  AreaTypeName: string | null;
  District: string | null;
  Taluka: string | null;
  PinCode: string | null;
  FatherName: string | null;
  MotherName: string | null;
  FatherOccupation: string | null;
  MotherOccupation: string | null;
  FamilyIncome: number | null;
  FamilyMembers: number | null;
  CategoryName: string | null;
  HouseTypeName: string | null;
  MonthlyRent: string | null;
  SourceName: string | null;
  CourseName: string | null;
  CollegeName: string | null;
  CollegeTypeName: string | null;
  ExpectedFees: number | null;
  SecuredPercentage: number | null;
  TotalMarks: number | null;
  Status: string | null;
  ApprovalStatus: StudentApprovalStatus;
  StudentPhotoPath: string | null;
  SSLCMarksCardPath: string | null;
  ElectricityBillPath: string | null;
  RationCardPath: string | null;
  IncomeCertificatePath: string | null;
  FamilyPhotoPath: string | null;
  HouseVideoPath: string | null;
  HouseVisitLink: string | null;
  Remark: string | null;
}

/** Response from GET /api/student-approval-grid/edit/{id} (student detail for edit) */
export interface PucApprovalStudentDetail {
  StudentID: number;
  StudentName: string;
  DateOfBirth: string | null;
  GenderID: number;
  ContactNumber: string | null;
  AlternateNumber: string | null;
  Email: string | null;
  Address: string | null;
  AreaTypeID: number;
  DistrictID: number;
  Taluka: string | null;
  PinCode: string | null;
  FatherName?: string | null;
  MotherName?: string | null;
  FatherOccupation?: string | null;
  MotherOccupation?: string | null;
  FamilyIncome?: number | null;
  FamilyMembers?: number | null;
  CategoryName?: string | null;
  HouseTypeName?: string | null;
  MonthlyRent?: string | null;
  SourceName?: string | null;
  CourseName?: string | null;
  CollegeName?: string | null;
  CollegeTypeName?: string | null;
  ExpectedFees?: number | null;
  SecuredPercentage?: number | null;
  TotalMarks?: number | null;
  HouseVisitLink?: string | null;
  Remark?: string | null;
  StudentPhotoPath: string | null;
  SSLCMarksCardPath: string | null;
  ElectricityBillPath: string | null;
  RationCardPath: string | null;
  IncomeCertificatePath: string | null;
  FamilyPhotoPath: string | null;
  HouseVideoPath: string | null;
}

/** Normalized row returned by GET /api/student-approval-grid/import-grid */
export interface PucImportedStudent extends PucApprovalStudent {
  ImportID: number;
  Timestamp?: string | null;
  ImportedDate?: string | null;
}

/** Normalized mutation response across approve, reject, delete, and import endpoints */
export interface ApprovalMutationResponse {
  Success: boolean;
  Message: string;
  Data?: unknown;
}

/** Generic dropdown DTO used by genders, districts, areas endpoints */
export interface PucApprovalDropdownDto {
  Id: number;
  Name: string;
}

/** Query params for GET /api/student-approval-grid/list */
export interface PucApprovalListQueryParams {
  role?: string;
  userId?: number;
}
