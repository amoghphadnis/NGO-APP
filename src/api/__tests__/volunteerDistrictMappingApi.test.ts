/**
 * Unit tests for volunteerDistrictMappingApi
 */

import api from '@/api/client';
import { volunteerDistrictMappingApi } from '@/api/admin/volunteerDistrictMappingApi';

jest.mock('@/api/client', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const mockGet = api.get as jest.Mock;
const mockPost = api.post as jest.Mock;

describe('volunteerDistrictMappingApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls GET /volunteer-district-mapping/setup and normalizes volunteers & districts', async () => {
    mockGet.mockResolvedValue({
      data: {
        success: true,
        volunteers: [{ userId: 15, name: 'Sham' }],
        districts: [{ districtId: 1, districtName: 'Dharwad' }],
      },
    });

    const res = await volunteerDistrictMappingApi.getSetup();

    expect(mockGet).toHaveBeenCalledWith('/volunteer-district-mapping/setup');
    expect(res.Executives).toEqual([{ Value: '15', Text: 'Sham' }]);
    expect(res.Districts).toEqual([{ Value: '1', Text: 'Dharwad' }]);
  });

  it('calls POST /volunteer-district-mapping/assign with { SelectedUserId, SelectedDistrictIds }', async () => {
    mockPost.mockResolvedValue({
      data: { success: true, message: 'Assigned' },
    });

    const res = await volunteerDistrictMappingApi.assign(15, [1, 2, 3]);

    expect(mockPost).toHaveBeenCalledWith('/volunteer-district-mapping/assign', {
      SelectedUserId: 15,
      SelectedDistrictIds: [1, 2, 3],
    });
    expect(res.success).toBe(true);
  });

  it('allows clearing all districts with empty array', async () => {
    mockPost.mockResolvedValue({
      data: { success: true, message: 'Cleared' },
    });

    const res = await volunteerDistrictMappingApi.assign(15, []);

    expect(mockPost).toHaveBeenCalledWith('/volunteer-district-mapping/assign', {
      SelectedUserId: 15,
      SelectedDistrictIds: [],
    });
    expect(res.success).toBe(true);
  });

  it('calls GET /volunteer-district-mapping/assigned/{userId}', async () => {
    mockGet.mockResolvedValue({
      data: {
        success: true,
        userId: 15,
        defaultDistrictUsed: true,
        count: 1,
        districtIds: [1],
      },
    });

    const res = await volunteerDistrictMappingApi.getAssigned(15);

    expect(mockGet).toHaveBeenCalledWith('/volunteer-district-mapping/assigned/15');
    expect(res).toEqual({ districtIds: [1], defaultDistrictUsed: true });
  });
});
