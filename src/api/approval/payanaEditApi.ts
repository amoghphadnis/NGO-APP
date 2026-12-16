/**
 * Payana Student EDIT API
 * Controller: VP_EditPayanaStudentsApiController
 * Route prefix: /api/edit-payana-students (all JWT)
 *
 *   GET  /dropdowns    -> PayanaEditDropdownsResponse
 *   GET  /{id}         -> PayanaStudentEditResponse
 *   POST /{id}/update  -> multipart; partial update; optional 5 file replacements
 */

import {
  EditMutationResponse,
  PayanaEditDropdownsResponse,
  PayanaStudentEditDto,
  PayanaStudentEditResponse,
  PayanaUpdateFields,
  PayanaUpdateRequest,
} from '@/types/editStudents';
import api from '../client';
import { appendDocumentFiles, appendScalarFields } from '../transformers/multipart';

const BASE_URL = '/edit-payana-students';

/**
 * Map PayanaStudentEditDto property names to exact POST /{id}/update multipart form keys.
 * VP_EditPayanaStudentsApiController reads specific lowercase keys for several fields.
 */
const WIRE_FIELD_KEY_MAP: Partial<Record<keyof PayanaUpdateFields, string>> = {
  SecuredPercentage: 'securedPercentage',
  BankAccountNumber: 'bankaccountno',
  IFSCCode: 'ifsccode',
  BankName: 'bankname',
  BranchName: 'branchname',
};

function mapPayanaUpdateFieldsToWire(fields: PayanaUpdateFields): Record<string, string | number | boolean | null | undefined> {
  const wireFields: Record<string, string | number | boolean | null | undefined> = {};
  (Object.keys(fields) as (keyof PayanaUpdateFields)[]).forEach((key) => {
    const val = fields[key];
    if (val === undefined) return;
    const wireKey = WIRE_FIELD_KEY_MAP[key] ?? key;
    wireFields[wireKey] = val;
  });
  return wireFields;
}

export async function getPayanaStudentForEdit(id: number): Promise<PayanaStudentEditResponse> {
  const res = await api.get(`${BASE_URL}/${id}`);
  return res.data as PayanaStudentEditResponse;
}

export async function getPayanaEditDropdowns(): Promise<PayanaEditDropdownsResponse> {
  const res = await api.get(`${BASE_URL}/dropdowns`);
  return res.data as PayanaEditDropdownsResponse;
}

export function buildPayanaUpdateFormData(req: PayanaUpdateRequest): FormData {
  const fd = new FormData();
  appendScalarFields(fd, mapPayanaUpdateFieldsToWire(req.fields));
  appendDocumentFiles(fd, req.files);
  return fd;
}

export async function updatePayanaStudent(
  id: number,
  req: PayanaUpdateRequest
): Promise<EditMutationResponse<PayanaStudentEditDto>> {
  const res = await api.post(`${BASE_URL}/${id}/update`, buildPayanaUpdateFormData(req));
  return res.data as EditMutationResponse<PayanaStudentEditDto>;
}

export const payanaEditApi = {
  get: getPayanaStudentForEdit,
  dropdowns: getPayanaEditDropdowns,
  update: updatePayanaStudent,
  buildFormData: buildPayanaUpdateFormData,
  queryKeys: {
    detail: (id: number) => ['payana', 'edit', id] as const,
    dropdowns: () => ['payana', 'editDropdowns'] as const,
  },
};
