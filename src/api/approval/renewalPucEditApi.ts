/**
 * Edit Renewal PUC API
 *
 * Contract: EDIT RENEWAL PUC API CONTRACT.md
 * Base Route: /api/renewal-puc
 *
 * Endpoints:
 *   GET  /api/renewal-puc/{id}       (JWT)    -> single RenewalPUC record
 *   GET  /api/renewal-puc/districts  (public) -> [{ DistrictID, DistrictName }]
 *   POST /api/renewal-puc/update     (JWT, multipart/form-data) -> partial update
 */

import api from '../client';
import { unwrapObject } from '../forms/renewalApiHelpers';
import { appendDocumentFiles, appendScalarFields } from '../transformers/multipart';
import { DocumentFile } from '@/types/documents';
import {
  RawRenewalPucStudent,
  RenewalPucDistrictOption,
  RenewalPucEditFileField,
  RenewalPucUpdateFields,
} from '@/types/renewalApproval';

const BASE_URL = '/renewal-puc';

export interface RenewalPucUpdateRequest {
  fields: RenewalPucUpdateFields;
  files?: Partial<Record<RenewalPucEditFileField, DocumentFile>>;
}

export async function getRenewalPucForEdit(id: number): Promise<RawRenewalPucStudent> {
  const res = await api.get(`${BASE_URL}/${id}`);
  return unwrapObject<RawRenewalPucStudent>(res.data);
}

export async function getRenewalPucDistricts(): Promise<RenewalPucDistrictOption[]> {
  const res = await api.get(`${BASE_URL}/districts`);
  const payload = res.data as Record<string, unknown> | unknown[];
  const arr = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as any)?.data)
      ? (payload as any).data
      : [];
  return arr
    .map((item: any) => ({
      DistrictID: Number(item?.DistrictID ?? item?.Id ?? item?.id ?? 0),
      DistrictName: String(item?.DistrictName ?? item?.Name ?? item?.name ?? '').trim(),
    }))
    .filter((d: RenewalPucDistrictOption) => Number.isFinite(d.DistrictID) && d.DistrictID > 0 && d.DistrictName.length > 0);
}

export function buildRenewalPucUpdateFormData(
  id: number,
  req: RenewalPucUpdateRequest
): FormData {
  const fd = new FormData();
  fd.append('Id', String(id));
  appendScalarFields(fd, req.fields);
  appendDocumentFiles(fd, req.files);
  return fd;
}

export async function updateRenewalPuc(
  id: number,
  req: RenewalPucUpdateRequest
): Promise<{ success: boolean; message: string; data?: RawRenewalPucStudent }> {
  const res = await api.post(`${BASE_URL}/update`, buildRenewalPucUpdateFormData(id, req));
  const data = (res.data ?? {}) as Record<string, unknown>;
  const success = Boolean(data.success ?? data.Success ?? true);
  const message = String(data.message ?? data.Message ?? 'Renewal PUC Updated Successfully');
  if (!success) {
    throw new Error(message || 'Failed to update Renewal PUC record.');
  }
  return {
    success,
    message,
    data: (data.data ?? data.Data) as RawRenewalPucStudent | undefined,
  };
}

export const renewalPucEditApi = {
  get: getRenewalPucForEdit,
  districts: getRenewalPucDistricts,
  update: updateRenewalPuc,
  buildFormData: buildRenewalPucUpdateFormData,
  queryKeys: {
    detail: (id: number) => ['renewalPucEdit', 'detail', id] as const,
    districts: () => ['renewalPucEdit', 'districts'] as const,
  },
};
