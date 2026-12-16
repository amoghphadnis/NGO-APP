/**
 * Payana Renewal Approval API
 *
 * Contract: PAYANA RENEWAL API CONTRACT.md
 * Base Route: /api/payana-renewal
 *
 * Endpoints:
 *   GET    /api/payana-renewal/list                  -> renewal list
 *   PUT    /api/payana-renewal/approve/{id}          -> approve with remark
 *   PUT    /api/payana-renewal/reject/{id}           -> reject with remark
 *   DELETE /api/payana-renewal/delete/{id}           -> soft delete (Status = 0)
 *   GET    /api/payana-renewal/import-grid           -> imported GoogleSheet_PayanaRenewal rows
 *   PUT    /api/payana-renewal/import/{id}/approve   -> approve imported student
 *   PUT    /api/payana-renewal/import/{id}/reject    -> reject imported student
 *
 * All endpoints require JWT authentication.
 */

import api from '../client';
import { assertMutationSuccess, unwrapArray } from '../forms/renewalApiHelpers';
import { ApprovalMutationResponse, ApprovalStudent } from '@/types/approval';
import {
  RawRenewalPayanaImportedStudent,
  RawRenewalPayanaStudent,
} from '@/types/renewalApproval';

const BASE_URL = '/payana-renewal';

function mapToApprovalStudent(raw: RawRenewalPayanaStudent): ApprovalStudent {
  return {
    id: raw.PayanaRenewalId,
    studentName: raw.StudentName || 'Unknown',
    email: raw.EmailId,
    contactNumber: raw.PrimaryNumber || null,
    district: raw.OtherDistrict || raw.DistrictName,
    approvalStatus: raw.ApproveStatus || 'Pending',
    remark: raw.Remark,
    infoRows: [
      { label: 'Payana ID', value: raw.PayanaId },
      { label: 'District', value: raw.OtherDistrict || raw.DistrictName },
      { label: 'College', value: raw.CollegeName },
      { label: 'College Type', value: raw.CollegeTypeName },
      { label: 'Course', value: raw.CourseS },
      { label: 'Stream', value: raw.CourseStream },
    ],
  };
}

async function getFullList(): Promise<RawRenewalPayanaStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  return unwrapArray<RawRenewalPayanaStudent>(response.data);
}

async function getList(): Promise<ApprovalStudent[]> {
  const rows = await getFullList();
  return rows.map(mapToApprovalStudent);
}

async function approve(id: number, remark?: string): Promise<ApprovalMutationResponse> {
  const response = await api.put(`${BASE_URL}/approve/${id}`, { Remark: remark || '' });
  return assertMutationSuccess(response.data, 'Payana renewal approved successfully.');
}

async function reject(id: number, remark?: string): Promise<ApprovalMutationResponse> {
  const response = await api.put(`${BASE_URL}/reject/${id}`, { Remark: remark || '' });
  return assertMutationSuccess(response.data, 'Payana renewal rejected successfully.');
}

async function deleteStudent(id: number): Promise<ApprovalMutationResponse> {
  const response = await api.delete(`${BASE_URL}/delete/${id}`);
  return assertMutationSuccess(response.data, 'Payana renewal deleted successfully.');
}

async function getImportedList(): Promise<RawRenewalPayanaImportedStudent[]> {
  const response = await api.get(`${BASE_URL}/import-grid`);
  return unwrapArray<RawRenewalPayanaImportedStudent>(response.data);
}

async function approveImported(id: number, remark?: string): Promise<ApprovalMutationResponse> {
  const response = await api.put(`${BASE_URL}/import/${id}/approve`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Imported student approved successfully.');
}

async function rejectImported(id: number, remark?: string): Promise<ApprovalMutationResponse> {
  const response = await api.put(`${BASE_URL}/import/${id}/reject`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Imported student rejected successfully.');
}

export const renewalPayanaApprovalApi = {
  getList,
  getFullList,
  approve,
  reject,
  delete: deleteStudent,
  getImportedList,
  approveImported,
  rejectImported,
  queryKey: ['renewalPayanaApproval', 'list'] as const,
  queryKeys: {
    list: ['renewalPayanaApproval', 'list'] as const,
    fullList: ['renewalPayanaApproval', 'fullList'] as const,
    importedList: ['renewalPayanaApproval', 'importedList'] as const,
  },
  invalidatePrefix: 'renewalPayanaApproval',
};
