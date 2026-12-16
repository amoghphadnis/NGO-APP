/**
 * Admin Student Tracking API Contract Tests
 *
 * Verifies all 10 /api/student-tracking/* endpoints and row normalization:
 * - GET /student-tracking/overview
 * - GET /student-tracking/{puc,professional,semi-professional,payana,
 *     format1-puc,format1-professional,renewal-puc,renewal-professional,renewal-payana}
 */

import {
  STUDENT_TRACKING_CATEGORIES,
  normalizeOverviewCounts,
  normalizeTrackedStudent,
  studentTrackingApi,
} from '@/api/admin/studentTrackingApi';

jest.mock('@/api/client', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  },
}));

import api from '@/api/client';

const mockGet = api.get as jest.MockedFunction<typeof api.get>;

describe('Student Tracking API — Contract Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls GET /student-tracking/overview and normalizes object-map counts', async () => {
    mockGet.mockResolvedValue({
      data: {
        success: true,
        data: {
          puc: 12,
          professional: 8,
          'semi-professional': 14,
          payana: 5,
          'format1-puc': 3,
          'format1-professional': 2,
          'renewal-puc': 7,
          'renewal-professional': 4,
          'renewal-payana': 1,
        },
      },
      status: 200,
      ok: true,
    });

    const counts = await studentTrackingApi.getOverview();

    expect(mockGet).toHaveBeenCalledWith('/student-tracking/overview');
    expect(counts).toEqual({
      puc: 12,
      professional: 8,
      'semi-professional': 14,
      payana: 5,
      'format1-puc': 3,
      'format1-professional': 2,
      'renewal-puc': 7,
      'renewal-professional': 4,
      'renewal-payana': 1,
    });
  });

  it('normalizes array-style overview responses', () => {
    const counts = normalizeOverviewCounts({
      data: [
        { Category: 'PUC', Count: 10 },
        { key: 'SemiProfessional', total: 14 },
        { slug: 'format1-1-puc', count: 4 },
      ],
    });

    expect(counts).toEqual({
      puc: 10,
      'semi-professional': 14,
      'format1-puc': 4,
    });
  });

  it.each(STUDENT_TRACKING_CATEGORIES)(
    'calls GET /student-tracking/$key for $label',
    async ({ key }) => {
      mockGet.mockResolvedValue({
        data: {
          success: true,
          data: [
            {
              Id: 101,
              StudentName: 'Amulya Uday Shastri',
              District: 'Belagavi',
              Remark: '',
              ApprovalStatus: 'Pending',
            },
          ],
        },
        status: 200,
        ok: true,
      });

      const rows = await studentTrackingApi.getCategoryStudents(key);

      expect(mockGet).toHaveBeenCalledWith(`/student-tracking/${key}`);
      expect(rows).toEqual([
        {
          id: '101-0',
          studentName: 'Amulya Uday Shastri',
          district: 'Belagavi',
          remark: 'No remarks available',
          approvalStatus: 'Pending',
        },
      ]);
    }
  );

  it('normalizes mixed casing and fallback values', () => {
    const row = normalizeTrackedStudent(
      {
        ApplicationID: 42,
        studentName: 'D',
        DistrictName: 'Dharwad',
        OtherDistrict: 'Kodagu',
        remarks: 'Verified documents',
        ApproveStatus: 'Approved',
      },
      3
    );

    expect(row).toEqual({
      id: '42-3',
      studentName: 'D',
      district: 'Kodagu',
      remark: 'Verified documents',
      approvalStatus: 'Approved',
    });
  });

  it('supports ApplicantName, PRId, and StudentFormat1ID from renewal/format1 endpoints', () => {
    const renewalRow = normalizeTrackedStudent(
      {
        PRId: 49,
        ApplicantName: 'Arjun tesr',
        District: 'Dharwad',
        Remarks: 'No remarks available',
        ApproveStatus: 'Pending',
      },
      0
    );

    expect(renewalRow).toEqual({
      id: '49-0',
      studentName: 'Arjun tesr',
      district: 'Dharwad',
      remark: 'No remarks available',
      approvalStatus: 'Pending',
    });
  });
});
