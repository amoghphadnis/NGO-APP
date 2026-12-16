/**
 * Volunteer normalization tests
 * The professional assignment endpoint returns { VolunteerID, VolunteerName }
 * while payana/semi-professional return { Id, Name, DisplayName } and some
 * endpoints return { Value, Text }. The picker must receive uniform
 * { Value, Text } rows and never surface dummy/blank options.
 */

jest.mock('@/api/client', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

import api from '@/api/client';
import {
  normalizeVolunteers,
  payanaVolunteerAssignmentApi,
  professionalVolunteerAssignmentApi,
  pucVolunteerAssignmentApi,
  semiProfessionalVolunteerAssignmentApi,
} from '../admin/volunteerAssignmentApi';

const mockGet = api.get as jest.MockedFunction<typeof api.get>;
const mockPost = api.post as jest.MockedFunction<typeof api.post>;
const mockPut = api.put as jest.MockedFunction<typeof api.put>;
const mockDelete = api.delete as jest.MockedFunction<typeof api.delete>;

describe('pucVolunteerAssignmentApi contracts', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls exact PUC endpoints, HTTP verbs, query params, and JSON body casing', async () => {
    mockGet.mockResolvedValueOnce({
      data: { success: true, count: 1, data: [{ Value: '1', Text: 'Dharwad' }] },
      status: 200,
      ok: true,
    });
    await pucVolunteerAssignmentApi.getDistricts();
    expect(mockGet).toHaveBeenCalledWith('/assign-volunteer-house-visit/districts');

    mockGet.mockResolvedValueOnce({
      data: { success: true, count: 1, data: [{ StudentID: 101, Source: 'New Student' }] },
      status: 200,
      ok: true,
    });
    await pucVolunteerAssignmentApi.getStudents(1);
    expect(mockGet).toHaveBeenCalledWith('/assign-volunteer-house-visit/students?districtId=1');

    mockGet.mockResolvedValueOnce({
      data: { success: true, count: 1, data: [{ Value: '25', Text: 'Rama (Dharwad)' }] },
      status: 200,
      ok: true,
    });
    await pucVolunteerAssignmentApi.getVolunteers(1);
    expect(mockGet).toHaveBeenCalledWith('/assign-volunteer-house-visit/volunteers?districtId=1');

    mockPost.mockResolvedValueOnce({
      data: { success: true, message: 'Assigned' },
      status: 200,
      ok: true,
    });
    await pucVolunteerAssignmentApi.assign({
      studentId: 101,
      volunteerId: 25,
      source: 'New Student',
    });
    expect(mockPost).toHaveBeenCalledWith('/assign-volunteer-house-visit/assign', {
      StudentID: 101,
      VolunteerID: 25,
      Source: 'New Student',
    });

    mockPut.mockResolvedValueOnce({
      data: { success: true, message: 'Reassigned' },
      status: 200,
      ok: true,
    });
    await pucVolunteerAssignmentApi.reassign({
      studentId: 101,
      volunteerId: 30,
      source: 'Google Sheet',
    });
    expect(mockPut).toHaveBeenCalledWith('/assign-volunteer-house-visit/reassign', {
      StudentID: 101,
      VolunteerID: 30,
      Source: 'Google Sheet',
    });

    mockDelete.mockResolvedValueOnce({
      data: { success: true, message: 'Cancelled' },
      status: 200,
      ok: true,
    });
    await pucVolunteerAssignmentApi.cancel({
      studentId: 501,
      source: 'Google Sheet',
    });
    expect(mockDelete).toHaveBeenCalledWith(
      '/assign-volunteer-house-visit/cancel?studentId=501&source=Google%20Sheet'
    );
  });

  it('throws when backend returns success: false in mutation response', async () => {
    mockPost.mockResolvedValueOnce({
      data: { success: false, message: 'Already assigned' },
      status: 200,
      ok: true,
    });
    await expect(
      pucVolunteerAssignmentApi.assign({
        studentId: 101,
        volunteerId: 25,
        source: 'New Student',
      })
    ).rejects.toThrow('Already assigned');
  });
});

describe('professionalVolunteerAssignmentApi contracts', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls all 7 Professional Volunteer Assignment endpoints with POST for reassign and cancel', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        districts: [{ DistrictID: 5, DistrictName: 'Belagavi' }],
        data: [{ StudentID: 123, Source: 'New Student', StudentName: 'Asha' }],
      },
      status: 200,
      ok: true,
    });
    const pageData = await professionalVolunteerAssignmentApi.getPageData();
    expect(mockGet).toHaveBeenCalledWith('/professional-volunteer-assignment/page');
    expect(pageData.districts).toEqual([{ Value: '5', Text: 'Belagavi' }]);

    mockGet.mockResolvedValueOnce({
      data: { success: true, count: 1, data: [{ DistrictID: 5, DistrictName: 'Belagavi' }] },
      status: 200,
      ok: true,
    });
    const districts = await professionalVolunteerAssignmentApi.getDistricts();
    expect(mockGet).toHaveBeenCalledWith('/professional-volunteer-assignment/districts');
    expect(districts.data).toEqual([{ Value: '5', Text: 'Belagavi' }]);

    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        count: 1,
        data: [{ StudentID: 123, Source: 'New Student', AnnualIncome: 60000 }],
      },
      status: 200,
      ok: true,
    });
    const students = await professionalVolunteerAssignmentApi.getStudents(5);
    expect(mockGet).toHaveBeenCalledWith('/professional-volunteer-assignment/students?districtId=5');
    expect(students.data[0].FamilyIncome).toBe(60000);

    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        count: 1,
        data: [{ VolunteerID: 25, VolunteerName: 'Rama (Belagavi)' }],
      },
      status: 200,
      ok: true,
    });
    const volunteers = await professionalVolunteerAssignmentApi.getVolunteers(5);
    expect(mockGet).toHaveBeenCalledWith('/professional-volunteer-assignment/volunteers?districtId=5');
    expect(volunteers.data).toEqual([{ Value: '25', Text: 'Rama (Belagavi)' }]);

    mockPost.mockResolvedValueOnce({
      data: { success: true, message: 'Assigned' },
      status: 200,
      ok: true,
    });
    await professionalVolunteerAssignmentApi.assign({
      studentId: 123,
      volunteerId: 25,
      source: 'New Student',
    });
    expect(mockPost).toHaveBeenCalledWith('/professional-volunteer-assignment/assign', {
      StudentID: 123,
      VolunteerID: 25,
      Source: 'New Student',
    });

    mockPost.mockResolvedValueOnce({
      data: { success: true, message: 'Reassigned' },
      status: 200,
      ok: true,
    });
    await professionalVolunteerAssignmentApi.reassign({
      studentId: 123,
      volunteerId: 30,
      source: 'Google Sheet',
    });
    expect(mockPost).toHaveBeenCalledWith('/professional-volunteer-assignment/reassign', {
      StudentID: 123,
      VolunteerID: 30,
      Source: 'Google Sheet',
    });

    mockPost.mockResolvedValueOnce({
      data: { success: true, message: 'Cancelled' },
      status: 200,
      ok: true,
    });
    await professionalVolunteerAssignmentApi.cancel({
      studentId: 123,
      source: 'New Student',
    });
    expect(mockPost).toHaveBeenCalledWith('/professional-volunteer-assignment/cancel', {
      StudentID: 123,
      Source: 'New Student',
    });
  });
});

describe('semiProfessionalVolunteerAssignmentApi contracts', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls all 7 Semi-Professional Volunteer Assignment endpoints with StudentId/VolunteerId casing', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        districts: [{ DistrictID: 1, DistrictName: 'Dharwad' }],
        data: [{ StudentID: 123, Source: 'New Student', StudentName: 'Test Semi' }],
      },
      status: 200,
      ok: true,
    });
    const init = await semiProfessionalVolunteerAssignmentApi.getPageData();
    expect(mockGet).toHaveBeenCalledWith('/semi-professional-volunteer-assignment/initial-data');
    expect(init.districts).toEqual([{ Value: '1', Text: 'Dharwad' }]);

    mockGet.mockResolvedValueOnce({
      data: { success: true, count: 1, data: [{ DistrictID: 1, DistrictName: 'Dharwad' }] },
      status: 200,
      ok: true,
    });
    await semiProfessionalVolunteerAssignmentApi.getDistricts();
    expect(mockGet).toHaveBeenCalledWith('/semi-professional-volunteer-assignment/districts');

    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        count: 1,
        data: [{ StudentID: 123, Source: 'New Student', AnnualIncome: 50000 }],
      },
      status: 200,
      ok: true,
    });
    const students = await semiProfessionalVolunteerAssignmentApi.getStudents(1);
    expect(mockGet).toHaveBeenCalledWith('/semi-professional-volunteer-assignment/students?districtId=1');
    expect(students.data[0].FamilyIncome).toBe(50000);

    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        count: 1,
        data: [{ Id: 15, DisplayName: 'sham (Dharwad)' }],
      },
      status: 200,
      ok: true,
    });
    const volunteers = await semiProfessionalVolunteerAssignmentApi.getVolunteers(1);
    expect(mockGet).toHaveBeenCalledWith('/semi-professional-volunteer-assignment/volunteers?districtId=1');
    expect(volunteers.data).toEqual([{ Value: '15', Text: 'sham (Dharwad)' }]);

    mockPost.mockResolvedValueOnce({
      data: { success: true, message: 'Assigned' },
      status: 200,
      ok: true,
    });
    await semiProfessionalVolunteerAssignmentApi.assign({
      studentId: 123,
      volunteerId: 15,
      source: 'New Student',
    });
    expect(mockPost).toHaveBeenCalledWith('/semi-professional-volunteer-assignment/assign', {
      StudentId: 123,
      VolunteerId: 15,
      Source: 'New Student',
    });

    mockPost.mockResolvedValueOnce({
      data: { success: true, message: 'Reassigned' },
      status: 200,
      ok: true,
    });
    await semiProfessionalVolunteerAssignmentApi.reassign({
      studentId: 123,
      volunteerId: 20,
      source: 'Google Sheet',
    });
    expect(mockPost).toHaveBeenCalledWith('/semi-professional-volunteer-assignment/reassign', {
      StudentId: 123,
      VolunteerId: 20,
      Source: 'Google Sheet',
    });

    mockPost.mockResolvedValueOnce({
      data: { success: true, message: 'Cancelled' },
      status: 200,
      ok: true,
    });
    await semiProfessionalVolunteerAssignmentApi.cancel({
      studentId: 123,
      source: 'Google Sheet',
    });
    expect(mockPost).toHaveBeenCalledWith('/semi-professional-volunteer-assignment/cancel', {
      StudentId: 123,
      Source: 'Google Sheet',
    });
  });
});

describe('payanaVolunteerAssignmentApi contracts', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls all 7 Payana Volunteer Assignment endpoints with StudentId/VolunteerId casing', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        districts: [{ DistrictID: 1, DistrictName: 'Dharwad' }],
        data: [],
      },
      status: 200,
      ok: true,
    });
    const init = await payanaVolunteerAssignmentApi.getPageData();
    expect(mockGet).toHaveBeenCalledWith('/payana-volunteer-assignment/initial-data');
    expect(init.districts).toEqual([{ Value: '1', Text: 'Dharwad' }]);

    mockGet.mockResolvedValueOnce({
      data: { success: true, count: 1, data: [{ DistrictID: 1, DistrictName: 'Dharwad' }] },
      status: 200,
      ok: true,
    });
    await payanaVolunteerAssignmentApi.getDistricts();
    expect(mockGet).toHaveBeenCalledWith('/payana-volunteer-assignment/districts');

    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        count: 1,
        data: [{ StudentID: 123, Source: 'New Student', FamilyIncome: 80000 }],
      },
      status: 200,
      ok: true,
    });
    const students = await payanaVolunteerAssignmentApi.getStudents(1);
    expect(mockGet).toHaveBeenCalledWith('/payana-volunteer-assignment/students?districtId=1');
    expect(students.data[0].FamilyIncome).toBe(80000);

    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        count: 1,
        data: [{ Id: 15, DisplayName: 'Rama (Dharwad)' }],
      },
      status: 200,
      ok: true,
    });
    const volunteers = await payanaVolunteerAssignmentApi.getVolunteers(1);
    expect(mockGet).toHaveBeenCalledWith('/payana-volunteer-assignment/volunteers?districtId=1');
    expect(volunteers.data).toEqual([{ Value: '15', Text: 'Rama (Dharwad)' }]);

    mockPost.mockResolvedValueOnce({
      data: { success: true, message: 'Assigned' },
      status: 201,
      ok: true,
    });
    const assignRes = await payanaVolunteerAssignmentApi.assign({
      studentId: 123,
      volunteerId: 15,
      source: 'New Student',
    });
    expect(assignRes.success).toBe(true);
    expect(mockPost).toHaveBeenCalledWith('/payana-volunteer-assignment/assign', {
      StudentId: 123,
      VolunteerId: 15,
      Source: 'New Student',
    });

    mockPost.mockResolvedValueOnce({
      data: { success: true, message: 'Reassigned' },
      status: 200,
      ok: true,
    });
    await payanaVolunteerAssignmentApi.reassign({
      studentId: 123,
      volunteerId: 20,
      source: 'New Student',
    });
    expect(mockPost).toHaveBeenCalledWith('/payana-volunteer-assignment/reassign', {
      StudentId: 123,
      VolunteerId: 20,
      Source: 'New Student',
    });

    mockPost.mockResolvedValueOnce({
      data: { success: true, message: 'Cancelled' },
      status: 200,
      ok: true,
    });
    await payanaVolunteerAssignmentApi.cancel({
      studentId: 123,
      source: 'Google Sheet',
    });
    expect(mockPost).toHaveBeenCalledWith('/payana-volunteer-assignment/cancel', {
      StudentId: 123,
      Source: 'Google Sheet',
    });
  });
});

describe('normalizeVolunteers', () => {
  it('returns [] for non-array input', () => {
    expect(normalizeVolunteers(undefined)).toEqual([]);
    expect(normalizeVolunteers(null)).toEqual([]);
    expect(normalizeVolunteers({})).toEqual([]);
  });

  it('maps the professional { VolunteerID, VolunteerName } shape', () => {
    const rows = normalizeVolunteers([
      { VolunteerID: 42, VolunteerName: 'Ravi K', Taluk: 'Dharwad' },
      { VolunteerID: 7, VolunteerName: 'Meena S' },
    ]);
    expect(rows).toEqual([
      { Value: '42', Text: 'Ravi K' },
      { Value: '7', Text: 'Meena S' },
    ]);
  });

  it('maps the payana/semi-professional { Id, DisplayName } shape', () => {
    const rows = normalizeVolunteers([
      { Id: 5, Name: 'Asha', DisplayName: 'Asha (Hubballi)' },
      { Id: 9, Name: 'Kiran' },
    ]);
    expect(rows).toEqual([
      { Value: '5', Text: 'Asha (Hubballi)' },
      { Value: '9', Text: 'Kiran' },
    ]);
  });

  it('passes through { Value, Text } rows', () => {
    const rows = normalizeVolunteers([{ Value: 3, Text: 'Naveen' }]);
    expect(rows).toEqual([{ Value: '3', Text: 'Naveen' }]);
  });

  it('drops rows without a valid positive id or a usable name', () => {
    const rows = normalizeVolunteers([
      { VolunteerID: 0, VolunteerName: 'Zero' },
      { VolunteerID: undefined, VolunteerName: 'NoId' },
      { Id: null, Name: 'NullId' },
      { VolunteerID: 12, VolunteerName: '' },
      { Id: 13 },
      { VolunteerID: 21, VolunteerName: 'Kept' },
    ]);
    expect(rows).toEqual([{ Value: '21', Text: 'Kept' }]);
  });
});
