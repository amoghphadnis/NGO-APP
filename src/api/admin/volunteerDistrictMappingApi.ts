/**
 * Volunteer District Mapping API
 *
 * Base Route: /api/volunteer-district-mapping
 *
 * Endpoints:
 *   GET  /api/volunteer-district-mapping/setup
 *       → { success, message, volunteers: [{ userId, name }], districts: [{ districtId, districtName }] }
 *   POST /api/volunteer-district-mapping/assign
 *       → body { SelectedUserId, SelectedDistrictIds } → { success, message }
 *   GET  /api/volunteer-district-mapping/assigned/{userId}
 *       → { success, message, userId, defaultDistrictUsed, count, districtIds }
 */

import api from '../client';
import type {
  AssignDistrictsData,
  AssignDistrictsMutationResponse,
  MappingDropdownItem,
} from './branchExecutiveMappingApi';

const BASE_URL = '/volunteer-district-mapping';

export interface VolunteerMappingUser {
  userId: number;
  name: string;
}

export interface VolunteerMappingDistrict {
  districtId: number;
  districtName: string;
}

export interface VolunteerDistrictSetupResponse {
  success: boolean;
  message?: string;
  volunteers?: VolunteerMappingUser[];
  districts?: VolunteerMappingDistrict[];
}

export interface VolunteerAssignedDistrictsResponse {
  success: boolean;
  message?: string;
  userId?: number;
  defaultDistrictUsed?: boolean;
  count?: number;
  districtIds?: number[];
}

export async function getVolunteerMappingSetup(): Promise<AssignDistrictsData> {
  const response = await api.get(`${BASE_URL}/setup`);
  const body = response.data as VolunteerDistrictSetupResponse;
  if (body && body.success === false) {
    throw new Error(body.message || 'Failed to load volunteer mapping setup');
  }
  const Executives: MappingDropdownItem[] = (body?.volunteers ?? []).map((v) => ({
    Value: String(v.userId),
    Text: v.name,
  }));
  const Districts: MappingDropdownItem[] = (body?.districts ?? []).map((d) => ({
    Value: String(d.districtId),
    Text: d.districtName,
  }));
  return { Executives, Districts };
}

export async function assignVolunteerDistricts(
  userId: number,
  districtIds: number[]
): Promise<AssignDistrictsMutationResponse> {
  const response = await api.post(`${BASE_URL}/assign`, {
    SelectedUserId: userId,
    SelectedDistrictIds: districtIds,
  });
  const data = response.data as AssignDistrictsMutationResponse;
  if (data && data.success === false) {
    throw new Error(data.message || 'Failed to assign districts to volunteer');
  }
  return data;
}

export async function getVolunteerAssignedDistricts(
  userId: number
): Promise<{ districtIds: number[]; defaultDistrictUsed: boolean }> {
  const response = await api.get(`${BASE_URL}/assigned/${userId}`);
  const body = response.data as VolunteerAssignedDistrictsResponse;
  if (body && body.success === false) {
    throw new Error(body.message || 'Failed to load assigned districts');
  }
  return {
    districtIds: Array.isArray(body?.districtIds) ? body.districtIds : [],
    defaultDistrictUsed: Boolean(body?.defaultDistrictUsed),
  };
}

export const volunteerDistrictMappingApi = {
  getSetup: getVolunteerMappingSetup,
  assign: assignVolunteerDistricts,
  getAssigned: getVolunteerAssignedDistricts,

  queryKeys: {
    setup: ['volunteerDistrictMapping', 'setup'] as const,
    assigned: (userId: number) =>
      ['volunteerDistrictMapping', 'assigned', userId] as const,
  },
};
