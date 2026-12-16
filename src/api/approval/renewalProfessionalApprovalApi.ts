/**
 * Professional Renewal Approval API
 *
 * Contract: PROFESSIONAL RENEWAL API CONTRACT.md
 * Base Route: /api/professional-renewal1
 *
 * Endpoints:
 *   GET    /api/professional-renewal1/list         -> renewal list
 *   POST   /api/professional-renewal1/approve/{id} -> approve with remark
 *   POST   /api/professional-renewal1/reject/{id}  -> reject with remark
 *   DELETE /api/professional-renewal1/delete/{id}  -> soft delete (Status = 0)
 *
 * All endpoints require JWT authentication.
 */

import api from '../client';
import { assertMutationSuccess, unwrapArray } from '../forms/renewalApiHelpers';
import { ApprovalMutationResponse, ApprovalStudent } from '@/types/approval';
import { RawRenewalProfessionalStudent } from '@/types/renewalApproval';

const BASE_URL = '/professional-renewal1';

function mapToApprovalStudent(raw: RawRenewalProfessionalStudent): ApprovalStudent {
  return {
    id: raw.PRId,
    studentName: raw.ApplicantName || 'Unknown',
    email: raw.EmailID,
    contactNumber: raw.WhatsAppNumber || raw.AlternateNumber || null,
    district: raw.OtherDistrict || raw.District,
    approvalStatus: raw.ApproveStatus || 'Pending',
    remark: raw.Remarks,
    infoRows: [
      { label: 'VPID', value: raw.VPIDNumber },
      { label: 'District', value: raw.OtherDistrict || raw.District },
      { label: 'Course', value: raw.CourseStudyingApplying },
      { label: 'Year', value: raw.CurrentCourseYear != null ? String(raw.CurrentCourseYear) : null },
      { label: 'College', value: raw.CollegeName },
      { label: 'College Type', value: raw.CollegeType },
      {
        label: 'Latest Result %',
        value: raw.LatestResultPercentage != null ? String(raw.LatestResultPercentage) : null,
      },
      {
        label: 'Scholarship Amount',
        value: raw.TotalScholarshipAmount != null ? `₹${raw.TotalScholarshipAmount}` : null,
      },
    ],
  };
}

async function getFullList(): Promise<RawRenewalProfessionalStudent[]> {
  const response = await api.get(`${BASE_URL}/list`);
  return unwrapArray<RawRenewalProfessionalStudent>(response.data);
}

async function getList(): Promise<ApprovalStudent[]> {
  const rows = await getFullList();
  return rows.map(mapToApprovalStudent);
}

async function approve(id: number, remark?: string): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/approve/${id}`, { Remark: remark || '' });
  return assertMutationSuccess(response.data, 'Professional renewal approved successfully.');
}

async function reject(id: number, remark?: string): Promise<ApprovalMutationResponse> {
  const response = await api.post(`${BASE_URL}/reject/${id}`, { Remark: remark || '' });
  return assertMutationSuccess(response.data, 'Professional renewal rejected successfully.');
}

async function deleteStudent(id: number): Promise<ApprovalMutationResponse> {
  const response = await api.delete(`${BASE_URL}/delete/${id}`);
  return assertMutationSuccess(response.data, 'Professional Renewal deleted successfully.');
}

export const renewalProfessionalApprovalApi = {
  getList,
  getFullList,
  approve,
  reject,
  delete: deleteStudent,
  queryKey: ['renewalProfessionalApproval', 'list'] as const,
  queryKeys: {
    list: ['renewalProfessionalApproval', 'list'] as const,
    fullList: ['renewalProfessionalApproval', 'fullList'] as const,
  },
  invalidatePrefix: 'renewalProfessionalApproval',
};
