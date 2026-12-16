/**
 * Edit Payana Renewal API
 *
 * Base Route: /api/edit-renewal-payana (all JWT)
 *
 * Endpoints:
 *   GET /api/edit-renewal-payana/{id}        -> single Payana Renewal record
 *   GET /api/edit-renewal-payana/dropdowns   -> Districts, Area Types, Castes, College Types
 *   PUT /api/edit-renewal-payana/update/{id} -> partial update (multipart/form-data)
 */

import api from '../client';
import { unwrapObject } from '../forms/renewalApiHelpers';
import { appendDocumentFiles, appendScalarFields } from '../transformers/multipart';
import { normalizePayanaDropdowns } from '../transformers/normalizeDropdowns';
import { DocumentFile } from '@/types/documents';
import {
  RawRenewalPayanaStudent,
  RenewalPayanaEditDropdowns,
  RenewalPayanaEditFileField,
  RenewalPayanaEditOption,
  RenewalPayanaUpdateFields,
} from '@/types/renewalApproval';

const BASE_URL = '/edit-renewal-payana';

export interface RenewalPayanaUpdateRequest {
  fields: RenewalPayanaUpdateFields;
  files?: Partial<Record<RenewalPayanaEditFileField, DocumentFile>>;
}

function normalizeGenericOptions(raw: unknown): RenewalPayanaEditOption[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any): RenewalPayanaEditOption | null => {
      if (typeof item === 'string') {
        const s = item.trim();
        return s ? { label: s, value: s } : null;
      }
      if (!item || typeof item !== 'object') return null;
      const value =
        item.DistrictID ??
        item.AreaTypeID ??
        item.PlaceID ??
        item.CasteCategoryID ??
        item.CasteID ??
        item.CollegeTypeID ??
        item.Id ??
        item.id ??
        item.value ??
        item.Value;
      const label = String(
        item.DistrictName ??
          item.AreaTypeName ??
          item.PlaceName ??
          item.CasteCategoryName ??
          item.CategoryName ??
          item.CasteName ??
          item.CollegeTypeName ??
          item.Name ??
          item.name ??
          item.label ??
          item.Text ??
          item.text ??
          ''
      ).trim();
      if (value === undefined || value === null || value === '' || !label) return null;
      return { value, label };
    })
    .filter((opt): opt is RenewalPayanaEditOption => opt !== null);
}

export async function getRenewalPayanaForEdit(
  id: number
): Promise<RawRenewalPayanaStudent> {
  const res = await api.get(`${BASE_URL}/${id}`);
  return unwrapObject<RawRenewalPayanaStudent>(res.data);
}

export async function getRenewalPayanaEditDropdowns(): Promise<RenewalPayanaEditDropdowns> {
  const res = await api.get(`${BASE_URL}/dropdowns`);
  const raw = (res.data ?? {}) as Record<string, any>;
  const root =
    raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
      ? raw.data
      : raw.Data && typeof raw.Data === 'object' && !Array.isArray(raw.Data)
        ? raw.Data
        : raw;

  const norm = normalizePayanaDropdowns(root);

  const rawAreas =
    root.AreaList ??
    root.AreaTypes ??
    root.areaTypes ??
    root.areas ??
    root.PlaceList ??
    root.Places ??
    root.places ??
    [];
  const rawCastes =
    root.CasteList ??
    root.CasteCategories ??
    root.Castes ??
    root.castes ??
    root.casteCategories ??
    [];
  const rawDistricts = root.DistrictList ?? root.Districts ?? root.districts ?? [];
  const rawCollegeTypes = root.CollegeTypeList ?? root.CollegeTypes ?? root.collegeTypes ?? [];

  return {
    districts: norm.districts.length > 0 ? norm.districts : normalizeGenericOptions(rawDistricts),
    areaTypes:
      norm.areaTypes && norm.areaTypes.length > 0
        ? norm.areaTypes
        : normalizeGenericOptions(rawAreas),
    castes: norm.castes.length > 0 ? norm.castes : normalizeGenericOptions(rawCastes),
    collegeTypes:
      norm.collegeTypes && norm.collegeTypes.length > 0
        ? norm.collegeTypes
        : normalizeGenericOptions(rawCollegeTypes),
  };
}

export function buildRenewalPayanaUpdateFormData(
  req: RenewalPayanaUpdateRequest
): FormData {
  const fd = new FormData();
  appendScalarFields(fd, req.fields as Record<string, string | number | boolean | null | undefined>);
  appendDocumentFiles(fd, req.files);
  return fd;
}

export async function updateRenewalPayana(
  id: number,
  req: RenewalPayanaUpdateRequest
): Promise<{ success: boolean; message: string; data?: RawRenewalPayanaStudent }> {
  const res = await api.put(
    `${BASE_URL}/update/${id}`,
    buildRenewalPayanaUpdateFormData(req)
  );
  const data = (res.data ?? {}) as Record<string, unknown>;
  const success = Boolean(data.success ?? data.Success ?? true);
  const message = String(
    data.message ?? data.Message ?? 'Payana Renewal Updated Successfully.'
  );
  if (!success) {
    throw new Error(message || 'Failed to update Payana Renewal record.');
  }
  return {
    success,
    message,
    data: (data.data ?? data.Data) as RawRenewalPayanaStudent | undefined,
  };
}

export const renewalPayanaEditApi = {
  get: getRenewalPayanaForEdit,
  dropdowns: getRenewalPayanaEditDropdowns,
  update: updateRenewalPayana,
  buildFormData: buildRenewalPayanaUpdateFormData,
  queryKeys: {
    detail: (id: number) => ['renewalPayanaEdit', 'detail', id] as const,
    dropdowns: () => ['renewalPayanaEdit', 'dropdowns'] as const,
  },
};
