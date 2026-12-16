/**
 * Assign Role API Contract Tests
 *
 * Verifies exact endpoint paths, HTTP methods, and payloads:
 * - GET  /assign-role/users
 * - GET  /assign-role/users/{id}
 * - GET  /assign-role/roles
 * - POST /assign-role/update ({ Id, SelectedRoles })
 */

import { assignRoleApi } from '@/api/admin/assignRoleApi';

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

describe('Assign Role API — Contract Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls GET /assign-role/users and returns user list', async () => {
    const users = [
      { Id: 7094, Name: 'Adithya S', Email: 'adithya86604@gmail.com', Role: 'Volunteer' },
    ];
    mockGet.mockResolvedValue({
      data: { success: true, count: 1, data: users },
      status: 200,
      ok: true,
    });

    const res = await assignRoleApi.getUsers();

    expect(mockGet).toHaveBeenCalledWith('/assign-role/users');
    expect(res).toEqual(users);
  });

  it('calls GET /assign-role/users/{id} and returns user detail with SelectedRoles', async () => {
    const detail = {
      Id: 5,
      Name: 'Test User',
      Email: 'test@example.com',
      Role: 'Admin',
      SelectedRoles: ['Admin', 'VP Employee', 'Volunteer'],
    };
    mockGet.mockResolvedValue({
      data: { success: true, data: detail },
      status: 200,
      ok: true,
    });

    const res = await assignRoleApi.getUser(5);

    expect(mockGet).toHaveBeenCalledWith('/assign-role/users/5');
    expect(res).toEqual(detail);
  });

  it('calls GET /assign-role/roles and returns available role strings', async () => {
    const roles = ['Admin', 'VP Employee', 'Volunteer'];
    mockGet.mockResolvedValue({
      data: { success: true, count: 3, data: roles },
      status: 200,
      ok: true,
    });

    const res = await assignRoleApi.getRoles();

    expect(mockGet).toHaveBeenCalledWith('/assign-role/roles');
    expect(res).toEqual(roles);
  });

  it('calls POST /assign-role/update with { Id, SelectedRoles }', async () => {
    mockPost.mockResolvedValue({
      data: { success: true, message: 'Roles updated successfully.' },
      status: 200,
      ok: true,
    });

    const res = await assignRoleApi.updateRoles({
      Id: 5,
      SelectedRoles: ['Admin', 'VP Employee', 'Volunteer'],
    });

    expect(mockPost).toHaveBeenCalledWith('/assign-role/update', {
      Id: 5,
      SelectedRoles: ['Admin', 'VP Employee', 'Volunteer'],
    });
    expect(res).toEqual({ success: true, message: 'Roles updated successfully.' });
  });

  it('throws when POST /assign-role/update returns success: false', async () => {
    mockPost.mockResolvedValue({
      data: { success: false, message: 'User not found.' },
      status: 200,
      ok: true,
    });

    await expect(
      assignRoleApi.updateRoles({ Id: 999999, SelectedRoles: ['Volunteer'] })
    ).rejects.toThrow('User not found.');
  });
});
