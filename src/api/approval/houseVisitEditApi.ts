/**
 * House Visit EDIT API (retrieve + partial update)
 *
 * Four program-specific controllers share identical shapes; only the prefix differs.
 * All endpoints require JWT.
 */

import {
  HouseVisitEditResponse,
  HouseVisitProgram,
  HouseVisitUpdateRequest,
  HouseVisitUpdateResponse,
} from '@/types/houseVisitEdit';
import api from '../client';
import { appendDocumentFile, appendScalarFields } from '../transformers/multipart';

const PREFIX: Record<HouseVisitProgram, string> = {
  puc: '/editpuc-house-visits',
  professional: '/edit-professional-house-visits',
  payana: '/edit-payana-house-visits',
  semiProfessional: '/edit-semi-professional-house-visits',
};

export function buildHouseVisitUpdateFormData(req: HouseVisitUpdateRequest): FormData {
  const fd = new FormData();
  const sanitizedFields = { ...req.fields };
  if (typeof sanitizedFields.VisitDate === 'string' && sanitizedFields.VisitDate.trim() === '') {
    delete sanitizedFields.VisitDate;
  }
  if (
    typeof sanitizedFields.DeclarationDate === 'string' &&
    sanitizedFields.DeclarationDate.trim() === ''
  ) {
    delete sanitizedFields.DeclarationDate;
  }
  appendScalarFields(fd, sanitizedFields);

  const members = (req.familyMembers ?? []).filter(
    (m) => Number.isInteger(m.FamilyID) && m.FamilyID > 0
  );
  if (members.length > 0) {
    fd.append('FamilyMembers', JSON.stringify(members));
  }

  (req.uploadedFiles ?? []).forEach((file) => appendDocumentFile(fd, 'UploadedFile', file));

  return fd;
}

/**
 * EditProfessionalHouseVisitApiController reads a JSON `model` field (which
 * carries both house visit scalar fields and `FamilyMembers`) plus `UploadedFile`.
 * Sending `FamilyMembers` as a standalone form field is ignored by that controller.
 */
export function buildProfessionalHouseVisitUpdateFormData(
  id: number,
  req: HouseVisitUpdateRequest
): FormData {
  const fd = new FormData();
  const model: Record<string, unknown> = { HouseVisitID: id };

  Object.entries(req.fields).forEach(([key, value]) => {
    if (value === undefined) return;
    if ((key === 'VisitDate' || key === 'DeclarationDate') && String(value).trim() === '') {
      return;
    }
    model[key] = value;
  });

  const members = (req.familyMembers ?? [])
    .filter((m) => Number.isInteger(m.FamilyID) && m.FamilyID > 0)
    .map((m) => ({ ...m, HouseVisitID: id }));
  if (members.length > 0) {
    model.FamilyMembers = members;
  }

  fd.append('model', JSON.stringify(model));
  (req.uploadedFiles ?? []).forEach((file) => appendDocumentFile(fd, 'UploadedFile', file));

  return fd;
}

/**
 * EditSemiProfessionalHouseVisitApiController parses family members from indexed
 * multipart fields `FamilyMembers[i].FamilyID`, `FamilyMembers[i].Name`, etc. (0..99).
 * A JSON-stringified `FamilyMembers` field is ignored by that controller.
 */
export function buildSemiProfessionalHouseVisitUpdateFormData(
  req: HouseVisitUpdateRequest
): FormData {
  const fd = new FormData();
  appendScalarFields(fd, req.fields);

  const members = (req.familyMembers ?? []).filter(
    (m) => Number.isInteger(m.FamilyID) && m.FamilyID > 0
  );
  members.forEach((member, index) => {
    const prefix = `FamilyMembers[${index}]`;
    fd.append(`${prefix}.FamilyID`, String(member.FamilyID));
    if (member.Name !== undefined) fd.append(`${prefix}.Name`, member.Name ?? '');
    if (member.Relation !== undefined) fd.append(`${prefix}.Relation`, member.Relation ?? '');
    if (member.Age !== undefined) fd.append(`${prefix}.Age`, member.Age ?? '');
    if (member.Education !== undefined) fd.append(`${prefix}.Education`, member.Education ?? '');
    if (member.Occupation !== undefined) fd.append(`${prefix}.Occupation`, member.Occupation ?? '');
    if (member.MonthlyIncome !== undefined) {
      fd.append(`${prefix}.MonthlyIncome`, member.MonthlyIncome ?? '');
    }
  });

  (req.uploadedFiles ?? []).forEach((file) => appendDocumentFile(fd, 'UploadedFile', file));

  return fd;
}

export interface HouseVisitEditApi {
  program: HouseVisitProgram;
  get(id: number): Promise<HouseVisitEditResponse>;
  update(id: number, req: HouseVisitUpdateRequest): Promise<HouseVisitUpdateResponse>;
  queryKeys: {
    detail: (id: number) => readonly unknown[];
  };
}

export function createHouseVisitEditApi(program: HouseVisitProgram): HouseVisitEditApi {
  const prefix = PREFIX[program];

  return {
    program,

    async get(id) {
      if (!Number.isInteger(id) || id <= 0) {
        throw new Error('Invalid House Visit ID.');
      }
      const res = await api.get(`${prefix}/${id}`);
      return res.data as HouseVisitEditResponse;
    },

    async update(id, req) {
      if (!Number.isInteger(id) || id <= 0) {
        throw new Error('Invalid House Visit ID.');
      }
      const formData =
        program === 'professional'
          ? buildProfessionalHouseVisitUpdateFormData(id, req)
          : program === 'semiProfessional'
            ? buildSemiProfessionalHouseVisitUpdateFormData(req)
            : buildHouseVisitUpdateFormData(req);
      const res = await api.post(`${prefix}/${id}/update`, formData);
      return res.data as HouseVisitUpdateResponse;
    },

    queryKeys: {
      detail: (id: number) => ['houseVisit', program, 'edit', id] as const,
    },
  };
}

export const pucHouseVisitEditApi = createHouseVisitEditApi('puc');
export const professionalHouseVisitEditApi = createHouseVisitEditApi('professional');
export const payanaHouseVisitEditApi = createHouseVisitEditApi('payana');
export const semiProfessionalHouseVisitEditApi = createHouseVisitEditApi('semiProfessional');

export const houseVisitEditApis: Record<HouseVisitProgram, HouseVisitEditApi> = {
  puc: pucHouseVisitEditApi,
  professional: professionalHouseVisitEditApi,
  payana: payanaHouseVisitEditApi,
  semiProfessional: semiProfessionalHouseVisitEditApi,
};
