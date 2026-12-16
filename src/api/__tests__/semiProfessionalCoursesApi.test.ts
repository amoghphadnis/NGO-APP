/**
 * Semi-Professional Courses API Contract Tests
 *
 * Verifies exact endpoint paths, HTTP methods, and payloads:
 * - GET    /semi-professional-courses/list
 * - GET    /semi-professional-courses/{id}
 * - POST   /semi-professional-courses/create   ({ CourseName })
 * - PUT    /semi-professional-courses/update   ({ CourseId, CourseName })
 * - DELETE /semi-professional-courses/delete/{id}
 */

import { semiProfessionalCoursesApi } from '@/api/admin/semiProfessionalCoursesApi';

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
const mockPut = api.put as jest.MockedFunction<typeof api.put>;
const mockDelete = api.delete as jest.MockedFunction<typeof api.delete>;

describe('Semi-Professional Courses API — Contract Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls GET /semi-professional-courses/list', async () => {
    const payload = {
      success: true,
      count: 1,
      data: [{ CourseId: 1, CourseName: 'Computer Science' }],
    };
    mockGet.mockResolvedValue({ data: payload, status: 200, ok: true });

    const res = await semiProfessionalCoursesApi.list();

    expect(mockGet).toHaveBeenCalledWith('/semi-professional-courses/list');
    expect(res).toEqual(payload);
  });

  it('calls GET /semi-professional-courses/{id}', async () => {
    const payload = {
      success: true,
      data: { CourseId: 1, CourseName: 'Computer Science' },
    };
    mockGet.mockResolvedValue({ data: payload, status: 200, ok: true });

    const res = await semiProfessionalCoursesApi.get(1);

    expect(mockGet).toHaveBeenCalledWith('/semi-professional-courses/1');
    expect(res).toEqual(payload);
  });

  it('calls POST /semi-professional-courses/create with { CourseName }', async () => {
    const payload = { success: true, message: 'Course created successfully.' };
    mockPost.mockResolvedValue({ data: payload, status: 201, ok: true });

    const res = await semiProfessionalCoursesApi.create({ CourseName: '  Computer Science  ' });

    expect(mockPost).toHaveBeenCalledWith('/semi-professional-courses/create', {
      CourseName: 'Computer Science',
    });
    expect(res).toEqual(payload);
  });

  it('calls PUT /semi-professional-courses/update with { CourseId, CourseName }', async () => {
    const payload = { success: true, message: 'Course updated successfully.' };
    mockPut.mockResolvedValue({ data: payload, status: 200, ok: true });

    const res = await semiProfessionalCoursesApi.update({
      CourseId: 1,
      CourseName: '  Computer Applications  ',
    });

    expect(mockPut).toHaveBeenCalledWith('/semi-professional-courses/update', {
      CourseId: 1,
      CourseName: 'Computer Applications',
    });
    expect(res).toEqual(payload);
  });

  it('calls DELETE /semi-professional-courses/delete/{id}', async () => {
    const payload = { success: true, message: 'Course deleted successfully.' };
    mockDelete.mockResolvedValue({ data: payload, status: 200, ok: true });

    const res = await semiProfessionalCoursesApi.delete(1);

    expect(mockDelete).toHaveBeenCalledWith('/semi-professional-courses/delete/1');
    expect(res).toEqual(payload);
  });
});
