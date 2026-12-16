/**
 * Edit Professional Renewal API
 *
 * Contract: EDIT PROFESSIONAL RENEWAL API CONTRACT.md
 * Base Route: /api/edit-professional-renewal (all JWT)
 *
 * Endpoints:
 *   GET  /api/edit-professional-renewal/{id}
 *   GET  /api/edit-professional-renewal/districts
 *   GET  /api/edit-professional-renewal/college-types
 *   POST /api/edit-professional-renewal/update (multipart/form-data)
 */

import api from '../client';
import { unwrapObject } from '../forms/renewalApiHelpers';
import { appendDocumentFiles, appendScalarFields } from '../transformers/multipart';
import { DocumentFile } from '@/types/documents';
import {
  RawRenewalProfessionalStudent,
  RenewalProfessionalEditFileField,
  RenewalProfessionalUpdateFields,
} from '@/types/renewalApproval';

const BASE_URL = '/edit-professional-renewal';

export interface RenewalProfessionalUpdateRequest {
  fields: RenewalProfessionalUpdateFields;
  files?: Partial<Record<RenewalProfessionalEditFileField, DocumentFile>>;
}

function normalizeStringOptions(payload: unknown): { label: string; value: string }[] {
  const arr = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as any)?.data)
      ? (payload as any).data
      : [];
  return arr
    .map((item: any) => {
      if (typeof item === 'string') {
        const s = item.trim();
        return s ? { label: s, value: s } : null;
      }
      const label = String(item?.text ?? item?.Text ?? item?.name ?? item?.Name ?? item?.value ?? '').trim();
      const value = String(item?.value ?? item?.Value ?? item?.text ?? item?.Text ?? label).trim();
      return label && value ? { label, value } : null;
    })
    .filter((o: { label: string; value: string } | null): o is { label: string; value: string } => Boolean(o));
}

export async function getRenewalProfessionalForEdit(
  id: number
): Promise<RawRenewalProfessionalStudent> {
  const res = await api.get(`${BASE_URL}/${id}`);
  return unwrapObject<RawRenewalProfessionalStudent>(res.data);
}

export async function getRenewalProfessionalDistricts(): Promise<{ label: string; value: string }[]> {
  const res = await api.get(`${BASE_URL}/districts`);
  return normalizeStringOptions(res.data);
}

export async function getRenewalProfessionalCollegeTypes(): Promise<{ label: string; value: string }[]> {
  const res = await api.get(`${BASE_URL}/college-types`);
  return normalizeStringOptions(res.data);
}

export function buildRenewalProfessionalUpdateFormData(
  prId: number,
  req: RenewalProfessionalUpdateRequest
): FormData {
  const fd = new FormData();
  fd.append('PRId', String(prId));
  appendScalarFields(fd, req.fields);
  appendDocumentFiles(fd, req.files);
  return fd;
}

export async function updateRenewalProfessional(
  prId: number,
  req: RenewalProfessionalUpdateRequest
): Promise<{ success: boolean; message: string; data?: RawRenewalProfessionalStudent }> {
  const res = await api.post(
    `${BASE_URL}/update`,
    buildRenewalProfessionalUpdateFormData(prId, req)
  );
  const data = (res.data ?? {}) as Record<string, unknown>;
  const success = Boolean(data.success ?? data.Success ?? true);
  const message = String(
    data.message ?? data.Message ?? 'Professional Renewal Updated Successfully.'
  );
  if (!success) {
    throw new Error(message || 'Failed to update Professional Renewal record.');
  }
  return {
    success,
    message,
    data: (data.data ?? data.Data) as RawRenewalProfessionalStudent | undefined,
  };
}

export const renewalProfessionalEditApi = {
  get: getRenewalProfessionalForEdit,
  districts: getRenewalProfessionalDistricts,
  collegeTypes: getRenewalProfessionalCollegeTypes,
  update: updateRenewalProfessional,
  buildFormData: buildRenewalProfessionalUpdateFormData,
  queryKeys: {
    detail: (id: number) => ['renewalProfessionalEdit', 'detail', id] as const,
    districts: () => ['renewalProfessionalEdit', 'districts'] as const,
    collegeTypes: () => ['renewalProfessionalEdit', 'collegeTypes'] as const,
  },
};
