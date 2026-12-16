/**
 * VP PUC Student Edit API Contract Tests
 *
 * Verifies /api/edit-vp-student/puc/*:
 * 1. GET  /edit-vp-student/puc/{id}
 * 2. GET  /edit-vp-student/puc/dropdowns
 * 3. POST /edit-vp-student/puc/{id}/update (multipart FormData partial text + 7 files)
 */

import { pucVpEditApi } from '@/api/approval/pucVpEditApi';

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
const mockPost = api.post as jest.MockedFunction<typeof api.post>;

describe('VP PUC Student Edit API — Contract Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('get calls GET /edit-vp-student/puc/{id} and normalizes wrapped student DTO', async () => {
    mockGet.mockResolvedValue({
      data: {
        success: true,
        data: {
          StudentID: 101,
          StudentName: 'Sharada Kulkarni',
          DateOfBirth: '2010-02-05T00:00:00',
          GenderID: 2,
          ContactNumber: '9869875463',
          DistrictID: 5,
          AreaTypeID: 1,
          RationCardPath: '/VPUploads/ration.pdf',
          HouseVideoPath: '/VPUploads/house.mp4',
        },
      },
      status: 200,
      ok: true,
    });

    const student = await pucVpEditApi.get(101);

    expect(mockGet).toHaveBeenCalledWith('/edit-vp-student/puc/101');
    expect(student.StudentID).toBe(101);
    expect(student.StudentName).toBe('Sharada Kulkarni');
    expect(student.GenderID).toBe(2);
    expect(student.RationCardPath).toBe('/VPUploads/ration.pdf');
    expect(student.HouseVideoPath).toBe('/VPUploads/house.mp4');
  });

  test('dropdowns calls GET /edit-vp-student/puc/dropdowns and normalizes mixed option shapes', async () => {
    mockGet.mockResolvedValue({
      data: {
        success: true,
        genders: [{ Id: 1, Name: 'Male' }, { Id: 2, Name: 'Female' }],
        areas: [{ id: 1, name: 'Urban' }],
        districts: [{ Value: 5, Text: 'Dharwad' }],
        fatherOccupations: [{ Id: 3, Name: 'Farmer' }],
        motherOccupations: [{ Id: 4, Name: 'Homemaker' }],
        casteCategories: [{ Id: 1, Name: 'GM' }],
        houseTypes: [{ Id: 2, Name: 'Rented' }],
        referenceSources: [{ Id: 1, Name: 'Teacher' }],
        courses: [{ Id: 10, Name: 'PUC I - Science' }],
        collegeTypes: [{ Id: 2, Name: 'Private Aided' }],
      },
      status: 200,
      ok: true,
    });

    const dd = await pucVpEditApi.dropdowns();

    expect(mockGet).toHaveBeenCalledWith('/edit-vp-student/puc/dropdowns');
    expect(dd.genders).toEqual([
      { id: 1, name: 'Male' },
      { id: 2, name: 'Female' },
    ]);
    expect(dd.areaTypes).toEqual([{ id: 1, name: 'Urban' }]);
    expect(dd.districts).toEqual([{ id: 5, name: 'Dharwad' }]);
    expect(dd.courses).toEqual([{ id: 10, name: 'PUC I - Science' }]);
  });

  test('update posts FormData with partial fields and file fields to /edit-vp-student/puc/{id}/update', async () => {
    mockPost.mockResolvedValue({
      data: { success: true, message: 'PUC student updated successfully' },
      status: 200,
      ok: true,
    });

    const res = await pucVpEditApi.update(101, {
      fields: {
        StudentName: 'Sharada K',
        FamilyIncome: 48000,
        HouseVisitLink: 'https://maps.google.com/?q=15.36,75.12',
      },
      files: {
        StudentPhoto: { uri: 'file:///tmp/photo.jpg', name: 'photo.jpg', type: 'image/jpeg', size: 100 },
        SSLCMarksCard: { uri: 'file:///tmp/sslc.pdf', name: 'sslc.pdf', type: 'application/pdf', size: 200 },
        RationCards: { uri: 'file:///tmp/ration.pdf', name: 'ration.pdf', type: 'application/pdf', size: 150 },
        HouseVideo: { uri: 'file:///tmp/house.mp4', name: 'house.mp4', type: 'video/mp4', size: 500 },
      },
    });

    expect(mockPost).toHaveBeenCalledTimes(1);
    const [url, body] = mockPost.mock.calls[0];
    expect(url).toBe('/edit-vp-student/puc/101/update');
    expect(body).toBeInstanceOf(FormData);
    expect(res.success).toBe(true);
    expect(res.message).toBe('PUC student updated successfully');
  });

  test('update throws when server returns success: false', async () => {
    mockPost.mockResolvedValue({
      data: { success: false, message: 'Validation failed' },
      status: 200,
      ok: true,
    });

    await expect(
      pucVpEditApi.update(101, { fields: { StudentName: 'Test' } })
    ).rejects.toThrow('Validation failed');
  });
});
