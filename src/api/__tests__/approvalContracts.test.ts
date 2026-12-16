/**
 * Contract Tests for Professional, Semi Professional, and Payana Approval APIs
 *
 * Verifies:
 * - Correct URL construction for list, approve, reject endpoints
 * - Correct request body / query param patterns per contract
 * - Response mapping to common ApprovalStudent shape
 * - Query key shapes for React Query
 */

import { professionalApprovalApi } from '@/api/approval/professionalApprovalApi';
import { semiProfessionalApprovalApi } from '@/api/approval/semiProfessionalApprovalApi';
import { payanaApprovalApi } from '@/api/approval/payanaApprovalApi';
import { payanaEditApi } from '@/api/approval/payanaEditApi';
import { format11PucApprovalApi } from '@/api/approval/format11PucApprovalApi';
import { pucEditApi } from '@/api/approval/pucEditApi';
import { professionalFormat11ApprovalApi } from '@/api/approval/professionalFormat11ApprovalApi';
import { professionalVpEditApi } from '@/api/approval/professionalVpEditApi';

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
const mockDelete = api.delete as jest.MockedFunction<typeof api.delete>;

// ── Professional Approval API ──────────────────────────────────────────────

describe('Professional Approval API (New) — Contract Tests', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('getList', () => {
    test('calls GET /new-professional-approval/list and maps response', async () => {
      mockGet.mockResolvedValue({
        data: {
          success: true,
          count: 1,
          data: [
            {
              ApplicationID: 101,
              StudentName: 'John Doe',
              Email: 'john@example.com',
              ContactNumber: '9876543210',
              DistrictName: 'Dharwad',
              OtherDistrict: null,
              CourseApplying: 'Engineering',
              CourseStream: 'Science',
              PUPercentage: 85.5,
              CETRank: '12345',
              NEETRank: null,
              FamilyIncome: 150000,
              ApproveStatus: 'Pending',
              Remark: null,
            },
          ],
        },
        status: 200,
        ok: true,
      });

      const result = await professionalApprovalApi.getList();
      expect(mockGet).toHaveBeenCalledWith('/new-professional-approval/list');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(101);
      expect(result[0].studentName).toBe('John Doe');
      expect(result[0].approvalStatus).toBe('Pending');
      expect(result[0].district).toBe('Dharwad');
      expect(result[0].infoRows.length).toBeGreaterThan(0);
    });

    test('handles empty data array', async () => {
      mockGet.mockResolvedValue({
        data: { success: true, count: 0, data: [] },
        status: 200,
        ok: true,
      });
      const result = await professionalApprovalApi.getList();
      expect(result).toEqual([]);
    });
  });

  describe('approve', () => {
    test('calls POST /new-professional-approval/approve/{id} with body { Remark }', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Professional student approved successfully.' },
        status: 200,
        ok: true,
      });
      await professionalApprovalApi.approve(101, 'Verified');
      expect(mockPost).toHaveBeenCalledWith('/new-professional-approval/approve/101', {
        Remark: 'Verified',
      });
    });

    test('sends empty string remark when not provided', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'ok' },
        status: 200,
        ok: true,
      });
      await professionalApprovalApi.approve(101);
      expect(mockPost).toHaveBeenCalledWith('/new-professional-approval/approve/101', {
        Remark: '',
      });
    });
  });

  describe('reject', () => {
    test('calls POST /new-professional-approval/reject/{id} with body { Remark }', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Professional student rejected successfully.' },
        status: 200,
        ok: true,
      });
      await professionalApprovalApi.reject(101, 'Insufficient docs');
      expect(mockPost).toHaveBeenCalledWith('/new-professional-approval/reject/101', {
        Remark: 'Insufficient docs',
      });
    });
  });

  test('queryKeys.list is correct shape', () => {
    expect(professionalApprovalApi.queryKeys.list).toEqual([
      'professionalApproval',
      'list',
    ]);
  });

  test('delete calls DELETE /new-professional-approval/delete/{id}', async () => {
    mockDelete.mockResolvedValue({
      data: { success: true, message: 'Deleted successfully' },
      status: 200,
      ok: true,
    });
    const res = await professionalApprovalApi.delete(101);
    expect(mockDelete).toHaveBeenCalledWith('/new-professional-approval/delete/101');
    expect(res.success).toBe(true);
  });

  test('importExcel posts FormData with File key to /new-professional-approval/import', async () => {
    mockPost.mockResolvedValue({
      data: { success: true, message: 'Imported successfully' },
      status: 200,
      ok: true,
    });
    const res = await professionalApprovalApi.importExcel({
      uri: 'file:///tmp/prof.xlsx',
      name: 'prof.xlsx',
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    expect(mockPost).toHaveBeenCalledTimes(1);
    expect(mockPost.mock.calls[0][0]).toBe('/new-professional-approval/import');
    expect(mockPost.mock.calls[0][1]).toBeInstanceOf(FormData);
    expect(res.success).toBe(true);
  });

  test('imported grid endpoints call correct paths and payloads', async () => {
    mockGet.mockResolvedValue({
      data: { success: true, data: [{ ApplicationID: 55, StudentName: 'Imported Prof' }] },
      status: 200,
      ok: true,
    });
    const rows = await professionalApprovalApi.getImportedList();
    expect(mockGet).toHaveBeenCalledWith('/new-professional-approval/imported/list');
    expect(rows[0].ApplicationID).toBe(55);

    mockPost.mockResolvedValue({
      data: { success: true, message: 'Imported student approved' },
      status: 200,
      ok: true,
    });
    await professionalApprovalApi.approveImported(55, 'Imported student approved');
    expect(mockPost).toHaveBeenCalledWith('/new-professional-approval/imported/approve/55', {
      Remark: 'Imported student approved',
    });

    await professionalApprovalApi.rejectImported(55, 'Incorrect student details');
    expect(mockPost).toHaveBeenCalledWith('/new-professional-approval/imported/reject/55', {
      Remark: 'Incorrect student details',
    });
  });
});

// ── Semi Professional Approval API ─────────────────────────────────────────

describe('Semi Professional Approval API — Contract Tests', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('getList', () => {
    test('calls GET /semi-professional-student-approval/list and maps response', async () => {
      mockGet.mockResolvedValue({
        data: {
          success: true,
          count: 1,
          data: [
            {
              ApplicationID: 25,
              StudentName: 'Rahul Kumar',
              Email: 'rahul@example.com',
              ContactNumber: '9876543210',
              DistrictName: 'Dharwad',
              OtherDistrict: null,
              CourseApplying: 'B.E.',
              CourseStream: 'Computer Science',
              PUPercentage: 82.5,
              CETRank: '12500',
              PTRank: '250',
              FamilyIncome: 150000,
              ApproveStatus: 'Pending',
              Remark: null,
            },
          ],
        },
        status: 200,
        ok: true,
      });

      const result = await semiProfessionalApprovalApi.getList();
      expect(mockGet).toHaveBeenCalledWith('/semi-professional-student-approval/list');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(25);
      expect(result[0].studentName).toBe('Rahul Kumar');
      expect(result[0].approvalStatus).toBe('Pending');
    });
  });

  describe('approve', () => {
    test('calls POST /semi-professional-student-approval/approve/{id} with ?remarks= query param, no body', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Student approved successfully.' },
        status: 200,
        ok: true,
      });
      await semiProfessionalApprovalApi.approve(25, 'Documents verified');
      expect(mockPost).toHaveBeenCalledWith(
        '/semi-professional-student-approval/approve/25?remarks=Documents+verified'
      );
    });

    test('omits remarks query param when not provided', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'ok' },
        status: 200,
        ok: true,
      });
      await semiProfessionalApprovalApi.approve(25);
      expect(mockPost).toHaveBeenCalledWith(
        '/semi-professional-student-approval/approve/25'
      );
    });
  });

  describe('reject', () => {
    test('calls POST /semi-professional-student-approval/reject/{id} with ?remarks= query param', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Student rejected successfully.' },
        status: 200,
        ok: true,
      });
      await semiProfessionalApprovalApi.reject(25, 'Incomplete');
      expect(mockPost).toHaveBeenCalledWith(
        '/semi-professional-student-approval/reject/25?remarks=Incomplete'
      );
    });
  });

  describe('getFullList', () => {
    test('calls GET /semi-professional-student-approval/list and unwraps raw DTO rows', async () => {
      mockGet.mockResolvedValue({
        data: {
          success: true,
          count: 1,
          data: [
            {
              ApplicationID: 25,
              StudentName: 'Rahul Kumar',
              PUPercentage: 82.5,
              CETRank: '12500',
              PTRank: '250',
              ApproveStatus: 'Pending',
            },
          ],
        },
        status: 200,
        ok: true,
      });

      const result = await semiProfessionalApprovalApi.getFullList();
      expect(mockGet).toHaveBeenCalledWith('/semi-professional-student-approval/list');
      expect(result).toHaveLength(1);
      expect(result[0].ApplicationID).toBe(25);
      expect(result[0].PTRank).toBe('250');
    });
  });

  describe('delete', () => {
    test('calls POST /semi-professional-student-approval/delete/{id}', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Student deleted successfully.' },
        status: 200,
        ok: true,
      });
      const res = await semiProfessionalApprovalApi.delete(25);
      expect(mockPost).toHaveBeenCalledWith('/semi-professional-student-approval/delete/25');
      expect(res.success).toBe(true);
    });
  });

  describe('imported grid endpoints', () => {
    test('getImportedList calls GET /semi-professional-student-approval/import-grid', async () => {
      mockGet.mockResolvedValue({
        data: { success: true, data: [{ ApplicationID: 99, StudentName: 'Imported' }] },
        status: 200,
        ok: true,
      });
      const res = await semiProfessionalApprovalApi.getImportedList();
      expect(mockGet).toHaveBeenCalledWith('/semi-professional-student-approval/import-grid');
      expect(res).toHaveLength(1);
    });

    test('approveImported calls POST /semi-professional-student-approval/import/approve/{id}?remarks=...', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Imported approved' },
        status: 200,
        ok: true,
      });
      await semiProfessionalApprovalApi.approveImported(25, 'Verified');
      expect(mockPost).toHaveBeenCalledWith(
        '/semi-professional-student-approval/import/approve/25?remarks=Verified'
      );
    });

    test('rejectImported calls POST /semi-professional-student-approval/import/reject/{id}?remarks=...', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Imported rejected' },
        status: 200,
        ok: true,
      });
      await semiProfessionalApprovalApi.rejectImported(25, 'Not eligible');
      expect(mockPost).toHaveBeenCalledWith(
        '/semi-professional-student-approval/import/reject/25?remarks=Not+eligible'
      );
    });
  });

  test('queryKeys shapes are correct', () => {
    expect(semiProfessionalApprovalApi.queryKeys.list).toEqual([
      'semiProfessionalApproval',
      'list',
    ]);
    expect(semiProfessionalApprovalApi.queryKeys.fullList).toEqual([
      'semiProfessionalApproval',
      'fullList',
    ]);
    expect(semiProfessionalApprovalApi.queryKeys.importedList).toEqual([
      'semiProfessionalApproval',
      'importedList',
    ]);
  });
});

// ── Payana Approval API ────────────────────────────────────────────────────

describe('Payana Approval API — Contract Tests', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('getList', () => {
    test('calls GET /payana-student-grid/list and maps response', async () => {
      mockGet.mockResolvedValue({
        data: {
          success: true,
          count: 1,
          data: [
            {
              StudentID: 101,
              StudentName: 'John Doe',
              Email: 'john@example.com',
              ContactNumber: '9876543210',
              DistrictName: 'Dharwad',
              OtherDistrict: '',
              CollegeName: 'Example College',
              CourseSA: 'B.Com',
              CourseStream: 'Commerce',
              SecuredPercentage: 82.5,
              AnnualFees: 25000,
              FamilyIncome: 120000,
              ApproveStatus: 'Pending',
              Remark: null,
            },
          ],
        },
        status: 200,
        ok: true,
      });

      const result = await payanaApprovalApi.getList();
      expect(mockGet).toHaveBeenCalledWith('/payana-student-grid/list');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(101);
      expect(result[0].studentName).toBe('John Doe');
      expect(result[0].approvalStatus).toBe('Pending');
    });
  });

  describe('approve', () => {
    test('calls POST /payana-student-grid/approve/{id} with body { Remark }', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Student approved successfully.' },
        status: 200,
        ok: true,
      });
      await payanaApprovalApi.approve(101, 'Approved after verification');
      expect(mockPost).toHaveBeenCalledWith('/payana-student-grid/approve/101', {
        Remark: 'Approved after verification',
      });
    });
  });

  describe('reject', () => {
    test('calls POST /payana-student-grid/reject/{id} with body { Remark }', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Student rejected successfully.' },
        status: 200,
        ok: true,
      });
      await payanaApprovalApi.reject(101, 'Rejected');
      expect(mockPost).toHaveBeenCalledWith('/payana-student-grid/reject/101', {
        Remark: 'Rejected',
      });
    });
  });

  test('queryKeys.list is correct shape', () => {
    expect(payanaApprovalApi.queryKeys.list).toEqual(['payanaApproval', 'list']);
    expect(payanaApprovalApi.queryKeys.fullList).toEqual(['payanaApproval', 'fullList']);
    expect(payanaApprovalApi.queryKeys.importedList).toEqual(['payanaApproval', 'importedList']);
    expect(payanaApprovalApi.queryKeys.detail(25)).toEqual(['payanaApproval', 'detail', 25]);
    expect(payanaApprovalApi.queryKeys.importedDetail(10)).toEqual([
      'payanaApproval',
      'importedDetail',
      10,
    ]);
  });

  test('getById calls GET /payana-student-grid/{id} and unwraps data', async () => {
    mockGet.mockResolvedValue({
      data: { success: true, data: { StudentID: 25, StudentName: 'Asha' } },
      status: 200,
      ok: true,
    });
    const student = await payanaApprovalApi.getById(25);
    expect(mockGet).toHaveBeenCalledWith('/payana-student-grid/25');
    expect(student.StudentID).toBe(25);
  });

  test('delete calls POST /payana-student-grid/delete/{id}', async () => {
    mockPost.mockResolvedValue({
      data: { success: true, message: 'Payana student deleted successfully.' },
      status: 200,
      ok: true,
    });
    const res = await payanaApprovalApi.delete(25);
    expect(mockPost).toHaveBeenCalledWith('/payana-student-grid/delete/25');
    expect(res.success).toBe(true);
  });

  test('imported endpoints call correct paths and payloads', async () => {
    mockGet.mockResolvedValue({
      data: { success: true, data: [{ ImportID: 10, StudentName: 'Imported Payana' }] },
      status: 200,
      ok: true,
    });
    const list = await payanaApprovalApi.getImportedList();
    expect(mockGet).toHaveBeenCalledWith('/payana-student-grid/imported/list');
    expect(list[0].ImportID).toBe(10);

    mockGet.mockResolvedValue({
      data: { success: true, data: { ImportID: 10, StudentName: 'Imported Payana' } },
      status: 200,
      ok: true,
    });
    const one = await payanaApprovalApi.getImportedById(10);
    expect(mockGet).toHaveBeenCalledWith('/payana-student-grid/imported/10');
    expect(one.ImportID).toBe(10);

    mockPost.mockResolvedValue({
      data: { success: true, message: 'Verified and approved.' },
      status: 200,
      ok: true,
    });
    await payanaApprovalApi.approveImported(10, 'Verified and approved.');
    expect(mockPost).toHaveBeenCalledWith('/payana-student-grid/imported/approve/10', {
      Remark: 'Verified and approved.',
    });

    await payanaApprovalApi.rejectImported(10, 'Invalid student details.');
    expect(mockPost).toHaveBeenCalledWith('/payana-student-grid/imported/reject/10', {
      Remark: 'Invalid student details.',
    });
  });

  test('importExcel posts FormData to /payana-student-grid/import and returns counts', async () => {
    mockPost.mockResolvedValue({
      data: {
        success: true,
        message: 'Excel import completed.',
        insertedCount: 2,
        failedCount: 0,
        errors: [],
      },
      status: 200,
      ok: true,
    });
    const res = await payanaApprovalApi.importExcel({
      uri: 'file:///tmp/payana.xlsx',
      name: 'payana.xlsx',
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    expect(mockPost).toHaveBeenCalledWith('/payana-student-grid/import', expect.any(FormData));
    expect(res.insertedCount).toBe(2);
    expect(res.failedCount).toBe(0);
  });
});

describe('Payana Edit API — Contract Tests', () => {
  beforeEach(() => jest.clearAllMocks());

  test('dropdowns and get endpoints call expected paths', async () => {
    mockGet.mockResolvedValueOnce({
      data: { success: true, genders: [{ Value: '1', Text: 'Male' }] },
      status: 200,
      ok: true,
    });
    await payanaEditApi.dropdowns();
    expect(mockGet).toHaveBeenCalledWith('/edit-payana-students/dropdowns');

    mockGet.mockResolvedValueOnce({
      data: { success: true, data: { StudentID: 25, StudentName: 'Test Student' } },
      status: 200,
      ok: true,
    });
    const detail = await payanaEditApi.get(25);
    expect(mockGet).toHaveBeenCalledWith('/edit-payana-students/25');
    expect(detail.data.StudentID).toBe(25);
  });

  test('update maps lowercase controller keys and posts multipart form-data', async () => {
    const fd = payanaEditApi.buildFormData({
      fields: {
        StudentName: 'Test Student',
        SecuredPercentage: '85',
        BankAccountNumber: '1234567890',
        IFSCCode: 'SBIN0001234',
        BankName: 'SBI',
        BranchName: 'Dharwad',
        IsAgreed: true,
      },
      files: {
        latestmarkscard: {
          uri: 'file:///tmp/marks.pdf',
          name: 'marks.pdf',
          type: 'application/pdf',
          size: 100,
        },
      },
    });

    expect(fd.get('StudentName')).toBe('Test Student');
    expect(fd.get('securedPercentage')).toBe('85');
    expect(fd.get('bankaccountno')).toBe('1234567890');
    expect(fd.get('ifsccode')).toBe('SBIN0001234');
    expect(fd.get('bankname')).toBe('SBI');
    expect(fd.get('branchname')).toBe('Dharwad');
    expect(fd.get('IsAgreed')).toBe('true');

    mockPost.mockResolvedValue({
      data: { success: true, message: 'Payana Student Updated Successfully.' },
      status: 200,
      ok: true,
    });
    const res = await payanaEditApi.update(25, { fields: { StudentName: 'Test Student' } });
    expect(mockPost).toHaveBeenCalledWith(
      '/edit-payana-students/25/update',
      expect.any(FormData)
    );
    expect(res.success).toBe(true);
  });
});

// ── Format 1.1 PUC Approval API ──────────────────────────────────────────

describe('Format 1.1 PUC Approval API — Contract Tests', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('getList', () => {
    test('calls GET /format1-1-puc/list and handles wrapped object response { success, data }', async () => {
      mockGet.mockResolvedValue({
        data: {
          success: true,
          count: 1,
          data: [
            {
              StudentFormat1ID: 7,
              StudentName: 'Tarangini K',
              Email: 'tarangini.kudari@vidyaposhak.org.in',
              DateOfBirth: '2026-08-18T00:00:00',
              ContactNumber: '9513322361',
              AlternateNumber: '9513322361',
              GenderName: 'Female',
              CategoryName: 'GM',
              DistrictName: 'Dharwad',
              OtherDistrict: '',
              Taluk: 'Hubballi',
              CourseName: 'PUC I - Science',
              CollegeName: 'KLE',
              CollegeTypeName: 'Private',
              CollegeFees: 5236,
              SSLCPercentage: 60,
              FamilyAnnualIncome: 50000,
              ApproveStatus: 'Pending',
              Remark: null,
            },
          ],
        },
        status: 200,
        ok: true,
      });

      const result = await format11PucApprovalApi.getList();
      expect(mockGet).toHaveBeenCalledWith('/format1-1-puc/list');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(7);
      expect(result[0].studentName).toBe('Tarangini K');
      expect(result[0].email).toBe('tarangini.kudari@vidyaposhak.org.in');
      expect(result[0].district).toBe('Dharwad');
      expect(result[0].approvalStatus).toBe('Pending');
      expect(result[0].infoRows).toEqual(
        expect.arrayContaining([
          { label: 'District', value: 'Dharwad' },
          { label: 'Taluk', value: 'Hubballi' },
          { label: 'Course', value: 'PUC I - Science' },
          { label: 'College', value: 'KLE' },
          { label: 'SSLC %', value: '60%' },
          { label: 'Family Income', value: '₹50000' },
          { label: 'Contact', value: '9513322361' },
        ])
      );
    });

    test('calls GET /format1-1-puc/list and handles raw array response', async () => {
      mockGet.mockResolvedValue({
        data: [
          {
            StudentFormat1ID: 8,
            StudentName: 'Ramesh P',
            Email: 'ramesh@example.com',
            DistrictName: 'Belagavi',
            OtherDistrict: null,
            ApproveStatus: 'Approved',
            Remark: 'Verified',
          },
        ],
        status: 200,
        ok: true,
      });

      const result = await format11PucApprovalApi.getList();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(8);
      expect(result[0].studentName).toBe('Ramesh P');
      expect(result[0].district).toBe('Belagavi');
      expect(result[0].approvalStatus).toBe('Approved');
    });

    test('handles empty or malformed data gracefully', async () => {
      mockGet.mockResolvedValue({
        data: null,
        status: 200,
        ok: true,
      });

      const result = await format11PucApprovalApi.getList();
      expect(result).toEqual([]);
    });
  });

  describe('approve', () => {
    test('calls POST /format1-1-puc/approve/{id} with { StudentFormat1ID, Remark }', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Student approved successfully.' },
        status: 200,
        ok: true,
      });

      await format11PucApprovalApi.approve(7, 'All documents valid');
      expect(mockPost).toHaveBeenCalledWith('/format1-1-puc/approve/7', {
        StudentFormat1ID: 7,
        Remark: 'All documents valid',
      });
    });
  });

  describe('reject', () => {
    test('calls POST /format1-1-puc/reject/{id} with { StudentFormat1ID, Remark }', async () => {
      mockPost.mockResolvedValue({
        data: { success: true, message: 'Student rejected successfully.' },
        status: 200,
        ok: true,
      });

      await format11PucApprovalApi.reject(7, 'Income exceeds criteria');
      expect(mockPost).toHaveBeenCalledWith('/format1-1-puc/reject/7', {
        StudentFormat1ID: 7,
        Remark: 'Income exceeds criteria',
      });
    });
  });

  test('queryKey and invalidatePrefix have expected values', () => {
    expect(format11PucApprovalApi.queryKey).toEqual(['format11PucApproval', 'list']);
    expect(format11PucApprovalApi.queryKeys.fullList).toEqual([
      'format11PucApproval',
      'fullList',
    ]);
    expect(format11PucApprovalApi.invalidatePrefix).toBe('format11PucApproval');
  });

  test('getFullList returns raw DTO rows and delete calls DELETE /format1-1-puc/delete/{id}', async () => {
    mockGet.mockResolvedValue({
      data: {
        success: true,
        data: [{ StudentFormat1ID: 156, StudentName: 'Rahul Kumar', Status: '1' }],
      },
      status: 200,
      ok: true,
    });
    const rows = await format11PucApprovalApi.getFullList();
    expect(mockGet).toHaveBeenCalledWith('/format1-1-puc/list');
    expect(rows[0].StudentFormat1ID).toBe(156);

    mockDelete.mockResolvedValue({
      data: { success: true, message: 'Deleted successfully.' },
      status: 200,
      ok: true,
    });
    const delRes = await format11PucApprovalApi.delete(156);
    expect(mockDelete).toHaveBeenCalledWith('/format1-1-puc/delete/156');
    expect(delRes.success).toBe(true);
  });
});

describe('Format 1.1 PUC Edit API — Contract Tests', () => {
  beforeEach(() => jest.clearAllMocks());

  test('dropdowns and get endpoints call expected paths', async () => {
    mockGet.mockResolvedValueOnce({
      data: { success: true, districts: [{ Value: '1', Text: 'Dharwad' }] },
      status: 200,
      ok: true,
    });
    await pucEditApi.dropdowns();
    expect(mockGet).toHaveBeenCalledWith('/edit-format1-1-puc-student/dropdowns');

    mockGet.mockResolvedValueOnce({
      data: { success: true, data: { StudentId: 156, StudentName: 'Test Student' } },
      status: 200,
      ok: true,
    });
    const detail = await pucEditApi.get(156);
    expect(mockGet).toHaveBeenCalledWith('/edit-format1-1-puc-student/156');
    expect(detail.data.StudentId).toBe(156);
  });

  test('update posts multipart form-data with FeeReceipt singular key', async () => {
    const fd = pucEditApi.buildFormData({
      fields: {
        StudentName: 'Test Student',
        SSLCPercentage: 85.5,
      },
      files: {
        FeeReceipt: {
          uri: 'file:///tmp/fee.pdf',
          name: 'fee.pdf',
          type: 'application/pdf',
          size: 100,
        },
      },
    });

    expect(fd.get('StudentName')).toBe('Test Student');
    expect(fd.get('SSLCPercentage')).toBe('85.5');
    expect(fd.get('FeeReceipt')).toBeTruthy();

    mockPost.mockResolvedValue({
      data: { success: true, message: 'Student details updated successfully.' },
      status: 200,
      ok: true,
    });
    const res = await pucEditApi.update(156, { fields: { StudentName: 'Test Student' } });
    expect(mockPost).toHaveBeenCalledWith(
      '/edit-format1-1-puc-student/156/update',
      expect.any(FormData)
    );
    expect(res.success).toBe(true);
  });
});

describe('Format 1.1 Professional Approval API — Contract Tests', () => {
  beforeEach(() => jest.clearAllMocks());

  test('checkIndex calls GET /professional-student-approval/index', async () => {
    mockGet.mockResolvedValue({
      data: { success: true, message: 'Professional Student Approval API is working.' },
      status: 200,
      ok: true,
    });
    const res = await professionalFormat11ApprovalApi.checkIndex();
    expect(mockGet).toHaveBeenCalledWith('/professional-student-approval/index');
    expect(res.success).toBe(true);
  });

  test('getFullList returns raw DTO rows and delete calls POST /professional-student-approval/delete/{id}', async () => {
    mockGet.mockResolvedValue({
      data: {
        success: true,
        data: [{ StudentID: 2033, StudentName: 'Test Student', ApproveStatus: 'Pending' }],
      },
      status: 200,
      ok: true,
    });
    const rows = await professionalFormat11ApprovalApi.getFullList();
    expect(mockGet).toHaveBeenCalledWith('/professional-student-approval/list');
    expect(rows[0].StudentID).toBe(2033);

    mockPost.mockResolvedValue({
      data: { success: true, message: 'Deleted successfully.' },
      status: 200,
      ok: true,
    });
    const delRes = await professionalFormat11ApprovalApi.delete(2033);
    expect(mockPost).toHaveBeenCalledWith('/professional-student-approval/delete/2033');
    expect(delRes.success).toBe(true);
  });

  test('approve and reject post { Remark } to /professional-student-approval/*', async () => {
    mockPost.mockResolvedValue({
      data: { success: true, message: 'Approved' },
      status: 200,
      ok: true,
    });
    await professionalFormat11ApprovalApi.approve(2033, 'Documents verified and approved.');
    expect(mockPost).toHaveBeenCalledWith('/professional-student-approval/approve/2033', {
      Remark: 'Documents verified and approved.',
    });

    await professionalFormat11ApprovalApi.reject(2033, 'Income certificate is not clear.');
    expect(mockPost).toHaveBeenCalledWith('/professional-student-approval/reject/2033', {
      Remark: 'Income certificate is not clear.',
    });
  });
});

describe('Format 1.1 Professional Edit API — Contract Tests', () => {
  beforeEach(() => jest.clearAllMocks());

  test('get and dropdowns normalize /edit-vp-student/professional/* responses', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          StudentID: 2033,
          StudentName: 'Test Student',
          MobileNumber: '9876543210',
          DistrictID: 5,
          PUPercentage: 85.5,
        },
      },
      status: 200,
      ok: true,
    });
    const student = await professionalVpEditApi.get(2033);
    expect(mockGet).toHaveBeenCalledWith('/edit-vp-student/professional/2033');
    expect(student.StudentID).toBe(2033);
    expect(student.MobileNumber).toBe('9876543210');

    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        dropdowns: {
          genders: [{ Id: 1, Name: 'Male' }],
          districts: [{ Value: 5, Text: 'Dharwad' }],
          courses: [{ id: 2, name: 'Engineering' }],
        },
      },
      status: 200,
      ok: true,
    });
    const dd = await professionalVpEditApi.dropdowns();
    expect(mockGet).toHaveBeenCalledWith('/edit-vp-student/professional/dropdowns');
    expect(dd.genders).toEqual([{ id: 1, name: 'Male' }]);
    expect(dd.districts).toEqual([{ id: 5, name: 'Dharwad' }]);
    expect(dd.courses).toEqual([{ id: 2, name: 'Engineering' }]);
  });

  test('update posts multipart form-data with exact controller file keys', async () => {
    const fd = professionalVpEditApi.buildFormData({
      fields: {
        StudentName: 'Test Student',
        MobileNumber: '9876543210',
        DistrictID: 1,
        CourseID: 2,
      },
      files: {
        PUCMarksCard: { uri: 'file:///tmp/puc.pdf', name: 'puc.pdf', type: 'application/pdf', size: 100 },
        RationCardPath: { uri: 'file:///tmp/ration.pdf', name: 'ration.pdf', type: 'application/pdf', size: 100 },
        CollegeIDPath: { uri: 'file:///tmp/cid.pdf', name: 'cid.pdf', type: 'application/pdf', size: 100 },
        StudentPhotoPath: { uri: 'file:///tmp/photo.jpg', name: 'photo.jpg', type: 'image/jpeg', size: 100 },
        AadharCard: { uri: 'file:///tmp/aadhar.pdf', name: 'aadhar.pdf', type: 'application/pdf', size: 100 },
      },
    });

    expect(fd.get('StudentName')).toBe('Test Student');
    expect(fd.get('MobileNumber')).toBe('9876543210');
    expect(fd.get('PUCMarksCard')).toBeTruthy();
    expect(fd.get('RationCardPath')).toBeTruthy();
    expect(fd.get('CollegeIDPath')).toBeTruthy();
    expect(fd.get('StudentPhotoPath')).toBeTruthy();
    expect(fd.get('AadharCard')).toBeTruthy();

    mockPost.mockResolvedValue({
      data: { success: true, message: 'Professional Student Updated Successfully.' },
      status: 200,
      ok: true,
    });
    const res = await professionalVpEditApi.update(2033, { fields: { StudentName: 'Test Student' } });
    expect(mockPost).toHaveBeenCalledWith(
      '/edit-vp-student/professional/2033/update',
      expect.any(FormData)
    );
    expect(res.success).toBe(true);
  });
});
