/**
 * User Management API (Admin / Admin(CEO))
 *
 * Pending Approvals (/api/user-approval):
 *   GET /user-approval/pending      -> pending registrations
 *   PUT /user-approval/approve/{id} -> approve pending user
 *   PUT /user-approval/reject/{id}  -> reject pending user
 *
 * Active Employees (/api/employeeslist):
 *   GET    /employeeslist/list        -> active employees
 *   PUT    /employeeslist/update      -> update employee { Id, Email, Password }
 *   DELETE /employeeslist/delete/{id} -> delete employee
 *
 * Legacy / Shared:
 *   POST /registration/toggle/{id}    -> deactivate active user
 *   POST /assign-role/update          -> assign roles
 */

import api from '../client';

export interface ManagedUser {
  Id: number;
  Name: string;
  Email: string;
  Mobile: string | null;
  Role: string;
  District?: string | null;
  OtherDistrict?: string | null;
  Taluk?: string | null;
  EmployeeID?: string | null;
  AssignedRole?: string | null;
  Status?: boolean | string;
}

export interface UpdateEmployeePayload {
  Id: number;
  Email: string;
  Password?: string;
}

export interface UserActionResponse {
  success: boolean;
  message: string;
}

function toUserList(raw: any): ManagedUser[] {
  const rows: ManagedUser[] = Array.isArray(raw) ? raw : (raw?.data || []);
  return rows;
}

function parseActionResponse(data: any, fallbackMessage: string): UserActionResponse {
  const success = data?.success ?? data?.Success ?? true;
  const message = data?.message ?? data?.Message ?? fallbackMessage;
  if (!success) {
    throw new Error(message || fallbackMessage);
  }
  return { success, message };
}

export const userManagementApi = {
  async getPendingUsers(): Promise<ManagedUser[]> {
    const response = await api.get('/user-approval/pending');
    return toUserList(response.data);
  },

  async approvePendingUser(id: number): Promise<UserActionResponse> {
    const response = await api.put(`/user-approval/approve/${id}`);
    return parseActionResponse(response.data, 'User approved successfully.');
  },

  async rejectPendingUser(id: number): Promise<UserActionResponse> {
    const response = await api.put(`/user-approval/reject/${id}`);
    return parseActionResponse(response.data, 'User rejected successfully.');
  },

  async getActiveUsers(): Promise<ManagedUser[]> {
    const response = await api.get('/employeeslist/list');
    return toUserList(response.data);
  },

  async updateEmployee(payload: UpdateEmployeePayload): Promise<UserActionResponse> {
    const body: UpdateEmployeePayload = {
      Id: payload.Id,
      Email: payload.Email,
    };
    if (payload.Password?.trim()) {
      body.Password = payload.Password.trim();
    }
    const response = await api.put('/employeeslist/update', body);
    return parseActionResponse(response.data, 'Employee updated successfully.');
  },

  async deleteEmployee(id: number): Promise<UserActionResponse> {
    const response = await api.delete(`/employeeslist/delete/${id}`);
    return parseActionResponse(response.data, 'Employee deleted successfully.');
  },

  async toggleStatus(id: number): Promise<{ success: boolean; newStatus: boolean }> {
    const response = await api.post(`/registration/toggle/${id}`);
    const data = response.data;
    return {
      success: data?.Success ?? data?.success ?? true,
      newStatus: data?.NewStatus ?? data?.newStatus ?? false,
    };
  },

  /**
   * Assign a role to a user (web "Assign Role" admin page).
   * POST /api/assign-role/update
   */
  async assignRole(
    id: number,
    role: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await api.post('/assign-role/update', {
      Id: id,
      SelectedRoles: [role],
    });
    const data = response.data;
    return {
      success: data?.success ?? data?.Success ?? true,
      message: data?.message ?? data?.Message ?? '',
    };
  },
};
