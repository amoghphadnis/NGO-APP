/**
 * PUC Approval Grid API Contract Tests
 *
 * Verifies all 12 endpoints under /student-approval-grid:
 * 1.  GET  /student-approval-grid/list
 * 2.  POST /student-approval-grid/approve/{id}  ({ Remark })
 * 3.  POST /student-approval-grid/reject/{id}   ({ Remark })
 * 4.  POST /student-approval-grid/delete/{id}
 * 5.  GET  /student-approval-grid/edit/{id}
 * 6.  GET  /student-approval-grid/genders
 * 7.  GET  /student-approval-grid/districts
 * 8.  GET  /student-approval-grid/areas
 * 9.  POST /student-approval-grid/import (FormData with file)
 * 10. GET  /student-approval-grid/import-grid
 * 11. POST /student-approval-grid/import-grid/approve/{id} ({ Remark })
 * 12. POST /student-approval-grid/import-grid/reject/{id}  ({ Remark })
 */

import {
  pucApprovalApi,
  resolveStudentMediaCandidates,
  resolveStudentMediaUrl,
} from '@/api/approval/pucApprovalApi';

// ── Mock the API client ──────────────────────────────────────────────────────

jest.mock('@/api/client', () => {
  const mockGet = jest.fn();
  const mockPost = jest.fn();
  return {
    __esModule: true,
    default: {
      get: mockGet,
      post: mockPost,
      put: jest.fn(),
      delete: jest.fn(),
      patch: jest.fn(),
    },
  };
});

import api from '@/api/client';

const mockGet = api.get as jest.MockedFunction<typeof api.get>;
const mockPost = api.post as jest.MockedFunction<typeof api.post>;

describe('PUC Approval Grid API — Contract Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── 1. GET /student-approval-grid/list ────────────────────────────────────

  describe('getApprovalList', () => {
    test('calls GET /student-approval-grid/list with no params (unwrapped array)', async () => {
      mockGet.mockResolvedValue({
        data: [{ StudentID: 1, StudentName: 'Rahul', ApprovalStatus: 'Pending' }],
        status: 200,
        ok: true,
      });

      const result = await pucApprovalApi.getList();

      expect(mockGet).toHaveBeenCalledWith('/student-approval-grid/list');
      expect(result).toHaveLength(1);
      expect(result[0].StudentID).toBe(1);
      expect(result[0].ApprovalStatus).toBe('Pending');
    });

    test('unwraps { success, data } wrapper and optional query params', async () => {
      mockGet.mockResolvedValue({
        data: {
          success: true,
          count: 1,
          data: [
            {
              StudentID: 1,
              StudentName: 'Rahul',
              DOB: '2003-04-20T00:00:00',
              GenderID: 1,
              Gender: 'Male',
              WhatsappNumber: '9876543210',
              AlternateNumber: null,
              Email: 'rahul@test.com',
              Address: 'Bangalore',
              Area: 'Urban',
              District: 'Bangalore',
              Taluk: 'North',
              Pincode: '560001',
              FatherName: 'Ramesh',
              MotherName: 'Suma',
              FatherOccupation: 'Farmer',
              MotherOccupation: 'Teacher',
              FamilyIncome: 500000,
              FamilyMembers: 4,
              Caste: 'OBC',
              HouseType: 'Owned',
              MonthlyRent: '0',
              ReferenceSource: 'Website',
              CourseName: 'B.Tech',
              CollegeName: 'ABC College',
              CollegeType: 'Private',
              ExpectedFees: 75000,
              Percentage: 92,
              TotalMarks: 580,
              Status: '1',
              ApproveStatus: 'Pending',
              StudentPhotoPath: 'photo.jpg',
              SSLCMarksCardPath: 'sslc.pdf',
              ElectricityBillPath: 'bill.pdf',
              RationCardPath: 'ration.pdf',
              IncomeCertificatePath: 'income.pdf',
              FamilyPhotoPath: 'family.jpg',
              HouseVideoPath: 'house.mp4',
              HouseVisitLink: 'https://maps.google.com/?q=12.9,77.5',
              Remarks: 'Eligible',
            },
          ],
        },
        status: 200,
        ok: true,
      });

      const result = await pucApprovalApi.getList({ role: 'Branch Executives', userId: 5 });

      expect(mockGet).toHaveBeenCalledWith(
        '/student-approval-grid/list?role=Branch+Executives&userId=5'
      );
      expect(result[0]).toMatchObject({
        StudentID: 1,
        StudentName: 'Rahul',
        GenderName: 'Male',
        ContactNumber: '9876543210',
        AreaTypeName: 'Urban',
        Taluka: 'North',
        PinCode: '560001',
        CategoryName: 'OBC',
        HouseTypeName: 'Owned',
        SourceName: 'Website',
        CollegeTypeName: 'Private',
        SecuredPercentage: 92,
        ApprovalStatus: 'Pending',
        HouseVisitLink: 'https://maps.google.com/?q=12.9,77.5',
        Remark: 'Eligible',
      });
    });
  });

  // ── 2. POST /student-approval-grid/approve/{id} ───────────────────────────

  describe('approveStudent', () => {
    test('calls POST /student-approval-grid/approve/{id} with empty Remark by default', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Student Approved Successfully' },
        status: 200,
        ok: true,
      });

      const result = await pucApprovalApi.approve(101);

      expect(mockPost).toHaveBeenCalledWith('/student-approval-grid/approve/101', { Remark: '' });
      expect(result.Success).toBe(true);
      expect(result.Message).toBe('Student Approved Successfully');
    });

    test('calls POST /student-approval-grid/approve/{id} with Remark body', async () => {
      mockPost.mockResolvedValue({
        data: { Success: true, Message: 'Student Approved Successfully', Data: null },
        status: 200,
        ok: true,
      });

      await pucApprovalApi.approve(101, 'Documents verified successfully');

      expect(mockPost).toHaveBeenCalledWith('/student-approval-grid/approve/101', {
        Remark: 'Documents verified successfully',
      });
    });
  });

  // ── 3. POST /student-approval-grid/reject/{id} ────────────────────────────

  describe('rejectStudent', () => {
    test('calls POST /student-approval-grid/reject/{id} with Remark body', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Student Rejected Successfully' },
        status: 200,
        ok: true,
      });

      const result = await pucApprovalApi.reject(101, 'Documents missing');

      expect(mockPost).toHaveBeenCalledWith('/student-approval-grid/reject/101', {
        Remark: 'Documents missing',
      });
      expect(result.Success).toBe(true);
      expect(result.Message).toBe('Student Rejected Successfully');
    });
  });

  // ── 4. POST /student-approval-grid/delete/{id} ────────────────────────────

  describe('deleteStudent', () => {
    test('calls POST /student-approval-grid/delete/{id}', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Student Deleted Successfully' },
        status: 200,
        ok: true,
      });

      const result = await pucApprovalApi.delete(101);

      expect(mockPost).toHaveBeenCalledWith('/student-approval-grid/delete/101');
      expect(result.Success).toBe(true);
      expect(result.Message).toBe('Student Deleted Successfully');
    });

    test('throws when server returns success: false with HTTP 200', async () => {
      mockPost.mockResolvedValue({
        data: { success: false, message: 'Student not found.' },
        status: 200,
        ok: true,
      });

      await expect(pucApprovalApi.delete(999)).rejects.toThrow('Student not found.');
    });
  });

  // ── 5. GET /student-approval-grid/edit/{id} ───────────────────────────────

  describe('getApprovalStudentById', () => {
    test('calls GET /student-approval-grid/edit/{id} and unwraps data', async () => {
      mockGet.mockResolvedValue({
        data: { data: { StudentID: 42, StudentName: 'Rahul' } },
        status: 200,
        ok: true,
      });

      const detail = await pucApprovalApi.getById(42);

      expect(mockGet).toHaveBeenCalledWith('/student-approval-grid/edit/42');
      expect(detail.StudentID).toBe(42);
    });
  });

  // ── 6-8. Dropdown endpoints ───────────────────────────────────────────────

  describe('Dropdown endpoints', () => {
    test('getGenders calls GET /student-approval-grid/genders', async () => {
      mockGet.mockResolvedValue({
        data: [{ Id: 1, Name: 'Male' }],
        status: 200,
        ok: true,
      });

      const result = await pucApprovalApi.getGenders();

      expect(mockGet).toHaveBeenCalledWith('/student-approval-grid/genders');
      expect(result[0]).toEqual({ Id: 1, Name: 'Male' });
    });

    test('getDistricts calls GET /student-approval-grid/districts', async () => {
      mockGet.mockResolvedValue({
        data: { data: [{ id: 2, name: 'Dharwad' }] },
        status: 200,
        ok: true,
      });

      const result = await pucApprovalApi.getDistricts();

      expect(mockGet).toHaveBeenCalledWith('/student-approval-grid/districts');
      expect(result[0]).toEqual({ Id: 2, Name: 'Dharwad' });
    });

    test('getAreas calls GET /student-approval-grid/areas', async () => {
      mockGet.mockResolvedValue({
        data: [{ Value: 1, Text: 'Urban' }],
        status: 200,
        ok: true,
      });

      const result = await pucApprovalApi.getAreas();

      expect(mockGet).toHaveBeenCalledWith('/student-approval-grid/areas');
      expect(result[0]).toEqual({ Id: 1, Name: 'Urban' });
    });
  });

  // ── 9-12. Excel Import APIs ───────────────────────────────────────────────

  describe('Excel import endpoints', () => {
    test('importExcel posts FormData with file key to /student-approval-grid/import', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Imported 5 records' },
        status: 200,
        ok: true,
      });

      const result = await pucApprovalApi.importExcel({
        uri: 'file:///tmp/students.xlsx',
        name: 'students.xlsx',
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      expect(mockPost).toHaveBeenCalledTimes(1);
      const [path, body] = mockPost.mock.calls[0];
      expect(path).toBe('/student-approval-grid/import');
      expect(body).toBeInstanceOf(FormData);
      expect(result.Success).toBe(true);
      expect(result.Message).toBe('Imported 5 records');
    });

    test('getImportGrid calls GET /student-approval-grid/import-grid', async () => {
      mockGet.mockResolvedValue({
        data: {
          data: [
            {
              ImportID: 10,
              StudentName: 'Imported Student',
              EmailAddress: 'imported@example.com',
              Place: 'Rural',
              CasteCategory: 'OBC',
              Course: 'Science',
              Approve: 'Approved',
              Timestamp: '2026-08-28 10:30:00',
              ImportedDate: '2026-08-28T10:35:00',
            },
          ],
        },
        status: 200,
        ok: true,
      });

      const rows = await pucApprovalApi.getImportGrid();

      expect(mockGet).toHaveBeenCalledWith('/student-approval-grid/import-grid');
      expect(rows[0].ImportID).toBe(10);
      expect(rows[0].StudentName).toBe('Imported Student');
      expect(rows[0].Email).toBe('imported@example.com');
      expect(rows[0].AreaTypeName).toBe('Rural');
      expect(rows[0].CategoryName).toBe('OBC');
      expect(rows[0].CourseName).toBe('Science');
      expect(rows[0].ApprovalStatus).toBe('Approved');
      expect(rows[0].Timestamp).toBe('2026-08-28 10:30:00');
      expect(rows[0].ImportedDate).toBe('2026-08-28T10:35:00');
    });

    test('approveImported calls POST /student-approval-grid/import-grid/approve/{id}', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Imported Student Approved' },
        status: 200,
        ok: true,
      });

      await pucApprovalApi.approveImported(10, 'Verified');

      expect(mockPost).toHaveBeenCalledWith('/student-approval-grid/import-grid/approve/10', {
        Remark: 'Verified',
      });
    });

    test('rejectImported calls POST /student-approval-grid/import-grid/reject/{id}', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Imported Student Rejected' },
        status: 200,
        ok: true,
      });

      await pucApprovalApi.rejectImported(10, 'Duplicate row');

      expect(mockPost).toHaveBeenCalledWith('/student-approval-grid/import-grid/reject/10', {
        Remark: 'Duplicate row',
      });
    });
  });

  // ── Query keys & Media URL helper ─────────────────────────────────────────

  describe('queryKeys & resolveStudentMediaUrl', () => {
    test('query key shapes', () => {
      expect(pucApprovalApi.queryKeys.list()).toEqual(['pucApproval', 'list', undefined]);
      expect(pucApprovalApi.queryKeys.list({ role: 'Admin' })).toEqual([
        'pucApproval',
        'list',
        { role: 'Admin' },
      ]);
      expect(pucApprovalApi.queryKeys.detail(42)).toEqual(['pucApproval', 'detail', 42]);
      expect(pucApprovalApi.queryKeys.importGrid()).toEqual(['pucApproval', 'importGrid']);
    });

    test('resolveStudentMediaUrl keeps absolute URLs and resolves relative paths', () => {
      expect(resolveStudentMediaUrl(null)).toBeNull();
      expect(resolveStudentMediaUrl('  ')).toBeNull();
      expect(resolveStudentMediaUrl('https://example.com/a.pdf')).toBe('https://example.com/a.pdf');
      expect(resolveStudentMediaUrl('~/Uploads/photo.jpg')).toBe(
        'https://vpwebservices.testserver.envisage-workflow.in/Uploads/photo.jpg'
      );
      expect(resolveStudentMediaUrl('/Uploads/marks.pdf')).toBe(
        'https://vpwebservices.testserver.envisage-workflow.in/Uploads/marks.pdf'
      );
    });

    test('resolveStudentMediaCandidates resolves /VPUploads/ for bare filenames and falls back across origins', () => {
      expect(resolveStudentMediaCandidates('/Uploads/house.mp4')).toEqual([
        'https://vpwebservices.testserver.envisage-workflow.in/Uploads/house.mp4',
        'https://testserver.envisage-workflow.in/Uploads/house.mp4',
      ]);
      expect(resolveStudentMediaCandidates('house.mp4')).toEqual([
        'https://testserver.envisage-workflow.in/VPUploads/house.mp4',
        'https://vpwebservices.testserver.envisage-workflow.in/VPUploads/house.mp4',
        'https://testserver.envisage-workflow.in/Uploads/house.mp4',
        'https://vpwebservices.testserver.envisage-workflow.in/Uploads/house.mp4',
        'https://vpwebservices.testserver.envisage-workflow.in/house.mp4',
        'https://testserver.envisage-workflow.in/house.mp4',
      ]);
    });
  });
});

// ── Role utils tests ─────────────────────────────────────────────────────────

import {
  canApproveReject,
  canAssignRoles,
  canAssignVolunteers,
  canCreatePayana,
  canManageSettings,
  canManageUsers,
  canViewApprovals,
  canViewDonors,
  formatRoleLabel,
  getRegistrationRoleOptions,
  isAdminRole,
  isDistrictScopedRole,
} from '@/utils/roleUtils';

describe('canViewApprovals / canApproveReject role checks', () => {
  test.each([canViewApprovals, canApproveReject])(
    'matches the web Approval/Reject menus',
    (fn) => {
      expect(fn('Program Manager')).toBe(true);
      expect(fn('Branch Executives')).toBe(true);
      expect(fn('Admin')).toBe(false);
      expect(fn('Admin(CEO)')).toBe(false);
      expect(fn('Volunteer')).toBe(false);
      expect(fn(undefined)).toBe(false);
    }
  );
});

describe('canManageUsers role check', () => {
  test('allows PM, Admin, Admin(CEO)', () => {
    expect(canManageUsers('Program Manager')).toBe(true);
    expect(canManageUsers('Admin')).toBe(true);
    expect(canManageUsers('Admin(CEO)')).toBe(true);
  });

  test('rejects field roles', () => {
    expect(canManageUsers('Volunteer')).toBe(false);
    expect(canManageUsers('Branch Executives')).toBe(false);
    expect(canManageUsers(undefined)).toBe(false);
  });
});

describe('canAssignRoles role check', () => {
  test('Admin only per web menu', () => {
    expect(canAssignRoles('Admin')).toBe(true);
    expect(canAssignRoles('Admin(CEO)')).toBe(true);
    expect(canAssignRoles('Program Manager')).toBe(false);
    expect(canAssignRoles('Branch Executives')).toBe(false);
  });
});

describe('canManageSettings role check', () => {
  test('PM + Admin roles', () => {
    expect(canManageSettings('Program Manager')).toBe(true);
    expect(canManageSettings('Admin')).toBe(true);
    expect(canManageSettings('Admin(CEO)')).toBe(true);
    expect(canManageSettings('Branch Executives')).toBe(false);
    expect(canManageSettings('Volunteer')).toBe(false);
  });
});

describe('canViewDonors role check', () => {
  test('Program Manager only', () => {
    expect(canViewDonors('Program Manager')).toBe(true);
    expect(canViewDonors('Admin')).toBe(false);
    expect(canViewDonors('Admin(CEO)')).toBe(false);
    expect(canViewDonors('Branch Executives')).toBe(false);
  });
});

describe('isAdminRole role check', () => {
  test('Admin and Admin(CEO)', () => {
    expect(isAdminRole('Admin')).toBe(true);
    expect(isAdminRole('Admin(CEO)')).toBe(true);
    expect(isAdminRole('Program Manager')).toBe(false);
    expect(isAdminRole('Branch Executives')).toBe(false);
    expect(isAdminRole('Volunteer')).toBe(false);
  });
});

describe('field-work role checks', () => {
  test('canAssignVolunteers: PM + Branch Executives', () => {
    expect(canAssignVolunteers('Program Manager')).toBe(true);
    expect(canAssignVolunteers('Branch Executives')).toBe(true);
    expect(canAssignVolunteers('Admin')).toBe(false);
    expect(canAssignVolunteers('Volunteer')).toBe(false);
  });

  test('canCreatePayana: PM + Branch Executives', () => {
    expect(canCreatePayana('Program Manager')).toBe(true);
    expect(canCreatePayana('Branch Executives')).toBe(true);
    expect(canCreatePayana('Admin')).toBe(false);
    expect(canCreatePayana('Volunteer')).toBe(false);
  });

  test('formatRoleLabel formats Branch Executives as singular without altering other roles', () => {
    expect(formatRoleLabel('Branch Executives')).toBe('Branch Executive');
    expect(formatRoleLabel('branch executives')).toBe('Branch Executive');
    expect(formatRoleLabel('Program Manager')).toBe('Program Manager');
    expect(formatRoleLabel('Volunteer')).toBe('Volunteer');
    expect(formatRoleLabel(undefined)).toBe('—');
    expect(formatRoleLabel('   ')).toBe('—');
  });

  test('getRegistrationRoleOptions matches all 7 web registration roles', () => {
    const options = getRegistrationRoleOptions();
    expect(options).toEqual([
      { label: 'Account Manager', value: 'Account Manager' },
      { label: 'Admin', value: 'Admin' },
      { label: 'Branch Executive', value: 'Branch Executives' },
      { label: 'Program Manager', value: 'Program Manager' },
      { label: 'Resource Mobilisation', value: 'Resource Mobilisation' },
      { label: 'Volunteer', value: 'Volunteer' },
      { label: 'VP Employee', value: 'VP Employee' },
    ]);
  });

  test('isDistrictScopedRole applies only to Volunteer and Branch Executives', () => {
    expect(isDistrictScopedRole('Volunteer')).toBe(true);
    expect(isDistrictScopedRole('Branch Executives')).toBe(true);
    expect(isDistrictScopedRole('VP Employee')).toBe(false);
    expect(isDistrictScopedRole('Admin')).toBe(false);
    expect(isDistrictScopedRole('Account Manager')).toBe(false);
    expect(isDistrictScopedRole('Program Manager')).toBe(false);
    expect(isDistrictScopedRole('Resource Mobilisation')).toBe(false);
  });
});

describe('resolveStudentMediaCandidates — folder hints', () => {
  test('prioritizes HouseDocUploads on website origin when passed preferredFolders', () => {
    const urls = resolveStudentMediaCandidates('house1.jpg', ['HouseDocUploads', 'Uploads']);
    expect(urls[0]).toBe('https://testserver.envisage-workflow.in/HouseDocUploads/house1.jpg');
    expect(urls).toContain('https://testserver.envisage-workflow.in/Uploads/house1.jpg');
  });

  test('prioritizes website origin for explicit ~/HouseDocUploads/ paths', () => {
    const urls = resolveStudentMediaCandidates('~/HouseDocUploads/doc.pdf');
    expect(urls[0]).toBe('https://testserver.envisage-workflow.in/HouseDocUploads/doc.pdf');
  });
});
