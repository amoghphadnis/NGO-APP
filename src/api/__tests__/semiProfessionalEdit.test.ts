/**
 * Semi Professional Student Edit API Contract Tests
 *
 * Verifies /api/semi-professional-students/*:
 * 1. GET  /semi-professional-students/{id}
 * 2. GET  /semi-professional-students/dropdowns
 * 3. POST /semi-professional-students/{id}/update (multipart FormData partial text + *Path files)
 */

import { semiProfessionalEditApi } from '@/api/approval/semiProfessionalEditApi';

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

describe('Semi Professional Student Edit API — Contract Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('get calls GET /semi-professional-students/{id} and normalizes student DTO', async () => {
    mockGet.mockResolvedValue({
      data: {
        success: true,
        data: {
          ApplicationID: 25,
          StudentName: 'Rahul Kumar',
          DOB: '2005-05-10T00:00:00',
          GenderID: 1,
          ContactNumber: '9876543210',
          DistrictID: 3,
          AreaTypeID: 1,
          CETRank: '1000',
          PTRank: '500',
          StudentSelfiePath: '/Uploads/selfie.jpg',
          PTRankSheetPath: '/Uploads/pt.pdf',
          HouseVideoPath: '/Uploads/house.mp4',
        },
      },
      status: 200,
      ok: true,
    });

    const student = await semiProfessionalEditApi.get(25);

    expect(mockGet).toHaveBeenCalledWith('/semi-professional-students/25');
    expect(student.ApplicationID).toBe(25);
    expect(student.StudentName).toBe('Rahul Kumar');
    expect(student.CETRank).toBe('1000');
    expect(student.PTRank).toBe('500');
    expect(student.StudentSelfiePath).toBe('/Uploads/selfie.jpg');
    expect(student.PTRankSheetPath).toBe('/Uploads/pt.pdf');
    expect(student.HouseVideoPath).toBe('/Uploads/house.mp4');
  });

  test('dropdowns calls GET /semi-professional-students/dropdowns and normalizes options', async () => {
    mockGet.mockResolvedValue({
      data: {
        success: true,
        areas: [{ id: 1, name: 'Urban' }],
        districts: [{ Id: 3, Name: 'Dharwad' }],
        genders: [{ Id: 1, Name: 'Male' }],
        castes: [{ Id: 2, Name: 'OBC' }],
        fatherOccupations: [{ Id: 4, Name: 'Farmer' }],
        motherOccupations: [{ Id: 5, Name: 'Homemaker' }],
        houseTypes: [{ Id: 1, Name: 'Owned' }],
      },
      status: 200,
      ok: true,
    });

    const dd = await semiProfessionalEditApi.dropdowns();

    expect(mockGet).toHaveBeenCalledWith('/semi-professional-students/dropdowns');
    expect(dd.areas).toEqual([{ id: 1, name: 'Urban' }]);
    expect(dd.districts).toEqual([{ id: 3, name: 'Dharwad' }]);
    expect(dd.genders).toEqual([{ id: 1, name: 'Male' }]);
    expect(dd.castes).toEqual([{ id: 2, name: 'OBC' }]);
    expect(dd.fatherOccupations).toEqual([{ id: 4, name: 'Farmer' }]);
    expect(dd.motherOccupations).toEqual([{ id: 5, name: 'Homemaker' }]);
    expect(dd.houseTypes).toEqual([{ id: 1, name: 'Owned' }]);
  });

  test('update posts FormData with partial fields and *Path files to /semi-professional-students/{id}/update', async () => {
    mockPost.mockResolvedValue({
      data: {
        success: true,
        message: 'Student updated successfully',
        data: { ApplicationID: 25, StudentName: 'Rahul K' },
      },
      status: 200,
      ok: true,
    });

    const res = await semiProfessionalEditApi.update(25, {
      fields: {
        StudentName: 'Rahul K',
        MonthlyRent: 5000,
        PTRank: '450',
      },
      files: {
        StudentSelfiePath: {
          uri: 'file:///tmp/selfie.jpg',
          name: 'selfie.jpg',
          type: 'image/jpeg',
          size: 100,
        },
        CETRankSheetPath: {
          uri: 'file:///tmp/cet.pdf',
          name: 'cet.pdf',
          type: 'application/pdf',
          size: 200,
        },
        PTRankSheetPath: {
          uri: 'file:///tmp/pt.pdf',
          name: 'pt.pdf',
          type: 'application/pdf',
          size: 150,
        },
        HouseVideoPath: {
          uri: 'file:///tmp/house.mp4',
          name: 'house.mp4',
          type: 'video/mp4',
          size: 500,
        },
      },
    });

    expect(mockPost).toHaveBeenCalledTimes(1);
    const [url, body] = mockPost.mock.calls[0];
    expect(url).toBe('/semi-professional-students/25/update');
    expect(body).toBeInstanceOf(FormData);
    expect(res.success).toBe(true);
    expect(res.message).toBe('Student updated successfully');
    expect(res.data?.StudentName).toBe('Rahul K');
  });

  test('update throws when backend returns success: false', async () => {
    mockPost.mockResolvedValue({
      data: { success: false, message: 'Invalid ApplicationID' },
      status: 200,
      ok: true,
    });

    await expect(
      semiProfessionalEditApi.update(25, { fields: { StudentName: 'Test' } })
    ).rejects.toThrow('Invalid ApplicationID');
  });
});
