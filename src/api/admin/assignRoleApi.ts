/**
 * Assign Role API (Admin / Admin(CEO))
 *
 * Route prefix: /api/assign-role — all endpoints require Bearer JWT.
 *
 * Endpoints:
 *   GET  /assign-role/users      -> { success, count, data: AssignRoleUser[] }
 *   GET  /assign-role/users/{id} -> { success, data: AssignRoleUserDetail }
 *   GET  /assign-role/roles      -> { success, count, data: string[] }
 *   POST /assign-role/update     -> body { Id, SelectedRoles } -> { success, message }
 */

import api from '../client';

const BASE_URL = '/assign-role';

export interface AssignRoleUser {
  Id: number;
  Name: string;
  Email: string;
  Role: string | null;
}

export interface AssignRoleUserDetail extends AssignRoleUser {
  SelectedRoles: string[];
}

export interface AssignRoleUsersResponse {
  success: boolean;
  count: number;
  data: AssignRoleUser[];
}

export interface AssignRoleUserDetailResponse {
  success: boolean;
  data: AssignRoleUserDetail;
}

export interface AssignRoleRolesResponse {
  success: boolean;
  count: number;
  data: string[];
}

export interface UpdateUserRolesRequest {
  Id: number;
  SelectedRoles: string[];
}

export interface UpdateUserRolesResponse {
  success: boolean;
  message: string;
}

export async function getAssignRoleUsers(): Promise<AssignRoleUser[]> {
  const res = await api.get(`${BASE_URL}/users`);
  const body = res.data as AssignRoleUsersResponse | AssignRoleUser[];
  if (Array.isArray(body)) return body;
  return body?.data || [];
}

export async function getAssignRoleUser(id: number): Promise<AssignRoleUserDetail> {
  const res = await api.get(`${BASE_URL}/users/${id}`);
  const body = res.data as AssignRoleUserDetailResponse | AssignRoleUserDetail;
  const detail = (body as AssignRoleUserDetailResponse)?.data ?? (body as AssignRoleUserDetail);
  return {
    ...detail,
    SelectedRoles: Array.isArray(detail?.SelectedRoles) ? detail.SelectedRoles : [],
  };
}

export async function getAssignRoleOptions(): Promise<string[]> {
  const res = await api.get(`${BASE_URL}/roles`);
  const body = res.data as AssignRoleRolesResponse | string[];
  if (Array.isArray(body)) return body;
  return body?.data || [];
}

export async function updateUserRoles(
  req: UpdateUserRolesRequest
): Promise<UpdateUserRolesResponse> {
  const res = await api.post(`${BASE_URL}/update`, req);
  const data = res.data;
  const success = data?.success ?? data?.Success ?? true;
  const message = data?.message ?? data?.Message ?? 'Roles updated successfully.';
  if (!success) {
    throw new Error(message || 'Failed to update roles');
  }
  return { success, message };
}

export const assignRoleApi = {
  getUsers: getAssignRoleUsers,
  getUser: getAssignRoleUser,
  getRoles: getAssignRoleOptions,
  updateRoles: updateUserRoles,
  queryKeys: {
    all: ['assignRole'] as const,
    users: () => ['assignRole', 'users'] as const,
    user: (id: number) => ['assignRole', 'user', id] as const,
    roles: () => ['assignRole', 'roles'] as const,
  },
};
