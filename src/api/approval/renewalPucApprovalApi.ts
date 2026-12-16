/**
 * PUC Renewal Approval API
 *
 * Contract: RENEWAL PUC API CONTRACT.md
 * Base Route: /api/renewalpuc
 *
 * Endpoints:
 *   GET   /api/renewalpuc/list                      -> renewal list
 *   POST  /api/renewalpuc/approve/{id}              -> approve with remark
 *   POST  /api/renewalpuc/reject/{id}               -> reject with remark
 *   POST  /api/renewalpuc/delete/{id}               -> soft delete (Status = 0)
 *   GET   /api/renewalpuc/import-grid               -> imported GoogleSheet_VP_Renewal rows
 *   POST  /api/renewalpuc/import-grid/approve/{id}  -> approve imported student
 *   POST  /api/renewalpuc/import-grid/reject/{id}   -> reject imported student
 *
 * All endpoints require JWT authentication.
 */

import api from '../client';
import { assertMutationSuccess, unwrapArray } from '../forms/renewalApiHelpers';
import { ApprovalMutationResponse, ApprovalStudent } from '@/types/approval';
import {
  RawRenewalPucImportedStudent,
  RawRenewalPucStudent,
} from '@/types/renewalApproval';

const BASE_URL = '/renewalpuc';

function mapToApprovalStudent(raw: RawRenewalPucStudent): ApprovalStudent {
  return {
    id: raw.Id,
    studentName: raw.ApplicantName || 'Unknown',
    email: raw.Email,
    contactNumber: raw.WhatsApp || raw.AlternateNumber || null,
    district: raw.DistrictName || raw.OtherDistrict || null,
    approvalStatus: raw.ApproveStatus || 'Pending',
    remark: raw.Remark,
    infoRows: [
      { label: 'VPID', value: raw.VPID },
      { label: 'District', value: raw.DistrictName || raw.OtherDistrict || null },
      { label: 'Course', value: raw.Course },
      { label: 'College', value: raw.CollegeName },
      { label: 'College Type', value: raw.CollegeType },
    ],
  };
}

async function getFullList(): Promise<RawRenewalPucStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  return unwrapArray<RawRenewalPucStudent>(response.data);
}

async function getList(): Promise<ApprovalStudent[]> {
  const rows = await getFullList();
  return rows.map(mapToApprovalStudent);
}

async function approve(id: number, remark?: string): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/approve/${id}`, { Remark: remark || '' });
  return assertMutationSuccess(response.data, 'Student approved successfully.');
}

async function reject(id: number, remark?: string): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/reject/${id}`, { Remark: remark || '' });
  return assertMutationSuccess(response.data, 'Student rejected successfully.');
}

async function deleteStudent(id: number): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/delete/${id}`);
  return assertMutationSuccess(response.data, 'Renewal PUC deleted successfully.');
}

async function getImportedList(): Promise<RawRenewalPucImportedStudent[]> {
  const response = await api.get(`${BASE_URL}/import-grid`);
  return unwrapArray<RawRenewalPucImportedStudent>(response.data);
}

async function approveImported(id: number, remark?: string): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/import-grid/approve/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Student approved successfully.');
}

async function rejectImported(id: number, remark?: string): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/import-grid/reject/${id}`, {
    Remark: remark || '',
  });
  return assertMutationSuccess(response.data, 'Student rejected successfully.');
}

export const renewalPucApprovalApi = {
  getList,
  getFullList,
  approve,
  reject,
  delete: deleteStudent,
  getImportedList,
  approveImported,
  rejectImported,
  queryKey: ['renewalPucApproval', 'list'] as const,
  queryKeys: {
    list: ['renewalPucApproval', 'list'] as const,
    fullList: ['renewalPucApproval', 'fullList'] as const,
    importedList: ['renewalPucApproval', 'importedList'] as const,
  },
  invalidatePrefix: 'renewalPucApproval',
};
