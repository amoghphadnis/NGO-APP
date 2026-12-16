/**
 * Branch Executive District Mapping API Contract Tests
 *
 * Verifies:
 * - GET  /branch-executive-district-mapping/assign-districts
 * - POST /branch-executive-district-mapping/assign-districts ({ SelectedUserId, SelectedDistrictIds })
 * - GET  /branch-executive-district-mapping/assigned-districts/{userId}
 */

import { branchExecutiveMappingApi } from '@/api/admin/branchExecutiveMappingApi';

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

describe('Branch Executive District Mapping API — Contract Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls GET /branch-executive-district-mapping/assign-districts', async () => {
    const formData = {
      Executives: [{ Value: '10', Text: 'Deepa C' }],
      Districts: [{ Value: '1', Text: 'Dharwad' }],
    };
    mockGet.mockResolvedValue({
      data: { success: true, data: formData },
      status: 200,
      ok: true,
    });

    const res = await branchExecutiveMappingApi.getForm();

    expect(mockGet).toHaveBeenCalledWith('/branch-executive-district-mapping/assign-districts');
    expect(res).toEqual(formData);
  });

  it('calls POST /branch-executive-district-mapping/assign-districts with { SelectedUserId, SelectedDistrictIds }', async () => {
    const payload = { success: true, message: 'Assigned Districts successfully!' };
    mockPost.mockResolvedValue({ data: payload, status: 200, ok: true });

    const res = await branchExecutiveMappingApi.assign(10, [1, 2, 3]);

    expect(mockPost).toHaveBeenCalledWith('/branch-executive-district-mapping/assign-districts', {
      SelectedUserId: 10,
      SelectedDistrictIds: [1, 2, 3],
    });
    expect(res).toEqual(payload);
  });

  it('throws when POST returns success: false', async () => {
    mockPost.mockResolvedValue({
      data: { success: false, message: 'Executive not found.' },
      status: 200,
      ok: true,
    });

    await expect(branchExecutiveMappingApi.assign(999, [1])).rejects.toThrow(
      'Executive not found.'
    );
  });

  it('calls GET /branch-executive-district-mapping/assigned-districts/{userId}', async () => {
    mockGet.mockResolvedValue({
      data: { success: true, data: [1, 2] },
      status: 200,
      ok: true,
    });

    const res = await branchExecutiveMappingApi.getAssigned(10);

    expect(mockGet).toHaveBeenCalledWith('/branch-executive-district-mapping/assigned-districts/10');
    expect(res).toEqual([1, 2]);
  });
});
