/**
 * User Management API Contract Tests
 *
 * Verifies exact endpoints, HTTP methods, and payloads for:
 * - Pending approvals:
 *   GET /user-approval/pending
 *   PUT /user-approval/approve/{id}
 *   PUT /user-approval/reject/{id}
 * - Active employees:
 *   GET    /employeeslist/list
 *   PUT    /employeeslist/update ({ Id, Email, Password? })
 *   DELETE /employeeslist/delete/{id}
 */

import { userManagementApi } from '@/api/admin/userManagementApi';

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
const mockPut = api.put as jest.MockedFunction<typeof api.put>;
const mockDelete = api.delete as jest.MockedFunction<typeof api.delete>;

describe('User Management API — Contract Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls GET /user-approval/pending', async () => {
    const rows = [
      { Id: 7096, Name: 'Sanjana', Email: 'sanjana@example.com', Mobile: '9686338472', Role: 'Account Manager' },
    ];
    mockGet.mockResolvedValue({
      data: { success: true, count: 1, data: rows },
      status: 200,
      ok: true,
    });

    const res = await userManagementApi.getPendingUsers();

    expect(mockGet).toHaveBeenCalledWith('/user-approval/pending');
    expect(res).toEqual(rows);
  });

  it('calls PUT /user-approval/approve/{id}', async () => {
    mockPut.mockResolvedValue({
      data: { success: true, message: 'User approved successfully.' },
      status: 200,
      ok: true,
    });

    const res = await userManagementApi.approvePendingUser(5);

    expect(mockPut).toHaveBeenCalledWith('/user-approval/approve/5');
    expect(res).toEqual({ success: true, message: 'User approved successfully.' });
  });

  it('calls PUT /user-approval/reject/{id}', async () => {
    mockPut.mockResolvedValue({
      data: { success: true, message: 'User rejected successfully.' },
      status: 200,
      ok: true,
    });

    const res = await userManagementApi.rejectPendingUser(5);

    expect(mockPut).toHaveBeenCalledWith('/user-approval/reject/5');
    expect(res).toEqual({ success: true, message: 'User rejected successfully.' });
  });

  it('calls GET /employeeslist/list', async () => {
    const rows = [
      { Id: 4014, Name: 'Admin', Email: 'admin@gmail.com', Mobile: '7676565456', Role: 'Admin' },
    ];
    mockGet.mockResolvedValue({
      data: { success: true, count: 1, data: rows },
      status: 200,
      ok: true,
    });

    const res = await userManagementApi.getActiveUsers();

    expect(mockGet).toHaveBeenCalledWith('/employeeslist/list');
    expect(res).toEqual(rows);
  });

  it('calls PUT /employeeslist/update with { Id, Email, Password }', async () => {
    mockPut.mockResolvedValue({
      data: { success: true, message: 'Employee updated successfully.' },
      status: 200,
      ok: true,
    });

    const res = await userManagementApi.updateEmployee({
      Id: 5,
      Email: 'employee@example.com',
      Password: 'NewPassword123',
    });

    expect(mockPut).toHaveBeenCalledWith('/employeeslist/update', {
      Id: 5,
      Email: 'employee@example.com',
      Password: 'NewPassword123',
    });
    expect(res).toEqual({ success: true, message: 'Employee updated successfully.' });
  });

  it('omits Password from PUT /employeeslist/update when blank', async () => {
    mockPut.mockResolvedValue({
      data: { success: true, message: 'Employee updated successfully.' },
      status: 200,
      ok: true,
    });

    await userManagementApi.updateEmployee({
      Id: 5,
      Email: 'employee@example.com',
      Password: '   ',
    });

    expect(mockPut).toHaveBeenCalledWith('/employeeslist/update', {
      Id: 5,
      Email: 'employee@example.com',
    });
  });

  it('calls DELETE /employeeslist/delete/{id}', async () => {
    mockDelete.mockResolvedValue({
      data: { success: true, message: 'Employee deleted successfully.' },
      status: 200,
      ok: true,
    });

    const res = await userManagementApi.deleteEmployee(5);

    expect(mockDelete).toHaveBeenCalledWith('/employeeslist/delete/5');
    expect(res).toEqual({ success: true, message: 'Employee deleted successfully.' });
  });
});
