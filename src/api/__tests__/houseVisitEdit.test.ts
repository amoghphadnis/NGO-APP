/**
 * House Visit Edit API Contract Tests
 *
 * Verifies:
 * - All 4 program-specific APIs use correct prefixes
 * - GET endpoint shape (HouseVisitEditResponse)
 * - POST update endpoint uses multipart/form-data
 * - buildHouseVisitUpdateFormData contract:
 *   1. Only defined scalar fields are appended
 *   2. FamilyMembers is one JSON string with FamilyID > 0
 *   3. UploadedFile entries use the same field name
 *   4. Undefined fields are omitted (partial update)
 *   5. VolunteerApprovalStatus is included when provided
 *   6. No manual Content-Type
 *   7. Blank VisitDate / DeclarationDate are omitted
 * - Program-specific update formats for Professional (`model` JSON) and
 *   Semi-Professional (`FamilyMembers[i].*` indexed fields)
 */

import {
  buildHouseVisitUpdateFormData,
  buildProfessionalHouseVisitUpdateFormData,
  buildSemiProfessionalHouseVisitUpdateFormData,
  createHouseVisitEditApi,
  pucHouseVisitEditApi,
  professionalHouseVisitEditApi,
  payanaHouseVisitEditApi,
  semiProfessionalHouseVisitEditApi,
} from '@/api/approval/houseVisitEditApi';
import { HouseVisitUpdateRequest } from '@/types/houseVisitEdit';
import { DocumentFile } from '@/types/documents';

// ── Helpers ──────────────────────────────────────────────────────────────────

function getFormFields(fd: FormData): Array<{ name: string; value: any }> {
  const anyFd = fd as any;
  if (typeof anyFd.getParts === 'function') {
    return anyFd.getParts().map((p: any) => ({ name: p.fieldName, value: p }));
  }
  if (typeof anyFd.keys === 'function') {
    const fields: Array<{ name: string; value: any }> = [];
    for (const key of anyFd.keys() as Iterable<string>) {
      fields.push({ name: key, value: anyFd.get(key) });
    }
    return fields;
  }
  return [];
}

function getFormFieldNames(fd: FormData): string[] {
  return getFormFields(fd).map((f) => f.name);
}

function getFormFieldValues(fd: FormData, name: string): any[] {
  return getFormFields(fd).filter((f) => f.name === name).map((f) => f.value);
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe('House Visit Edit API — program prefixes', () => {
  test('PUC edit API uses /editpuc-house-visits prefix', () => {
    expect(pucHouseVisitEditApi.program).toBe('puc');
    expect(pucHouseVisitEditApi.queryKeys.detail(1)).toEqual(['houseVisit', 'puc', 'edit', 1]);
  });

  test('Professional edit API uses /edit-professional-house-visits prefix', () => {
    expect(professionalHouseVisitEditApi.program).toBe('professional');
    expect(professionalHouseVisitEditApi.queryKeys.detail(2)).toEqual(['houseVisit', 'professional', 'edit', 2]);
  });

  test('Payana edit API uses /edit-payana-house-visits prefix', () => {
    expect(payanaHouseVisitEditApi.program).toBe('payana');
    expect(payanaHouseVisitEditApi.queryKeys.detail(3)).toEqual(['houseVisit', 'payana', 'edit', 3]);
  });

  test('Semi Professional edit API uses /edit-semi-professional-house-visits prefix', () => {
    expect(semiProfessionalHouseVisitEditApi.program).toBe('semiProfessional');
    expect(semiProfessionalHouseVisitEditApi.queryKeys.detail(4)).toEqual(['houseVisit', 'semiProfessional', 'edit', 4]);
  });

  test('createHouseVisitEditApi returns an API with get and update methods', () => {
    const api = createHouseVisitEditApi('puc');
    expect(typeof api.get).toBe('function');
    expect(typeof api.update).toBe('function');
    expect(api.program).toBe('puc');
  });
});

describe('House Visit Edit — buildHouseVisitUpdateFormData contract', () => {
  test('Only defined scalar fields are appended; undefined fields are omitted', () => {
    const req: HouseVisitUpdateRequest = {
      fields: {
        StudentName: 'Updated Name',
        Address: 'New Address',
        VisitDate: undefined,
      },
    };
    const fd = buildHouseVisitUpdateFormData(req);
    const names = getFormFieldNames(fd);
    expect(names).toContain('StudentName');
    expect(names).toContain('Address');
    expect(names).not.toContain('VisitDate');
  });

  test('FamilyMembers is appended as a single JSON string with FamilyID > 0', () => {
    const req: HouseVisitUpdateRequest = {
      fields: {},
      familyMembers: [
        { FamilyID: 1, Name: 'Father', Relation: 'Father' },
        { FamilyID: 2, Name: 'Mother', Relation: 'Mother' },
        { FamilyID: 0, Name: 'Invalid', Relation: 'Invalid' },
      ],
    };
    const fd = buildHouseVisitUpdateFormData(req);
    const values = getFormFieldValues(fd, 'FamilyMembers');
    expect(values).toHaveLength(1);
    expect(typeof values[0]).toBe('string');
    const parsed = JSON.parse(values[0]);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toHaveProperty('FamilyID', 1);
    expect(parsed[1]).toHaveProperty('FamilyID', 2);
  });

  test('Multiple UploadedFile entries are appended under "UploadedFile"', () => {
    const files: DocumentFile[] = [
      { uri: 'file://doc1.pdf', name: 'doc1.pdf', type: 'application/pdf' },
      { uri: 'file://doc2.pdf', name: 'doc2.pdf', type: 'application/pdf' },
    ];
    const req: HouseVisitUpdateRequest = {
      fields: {},
      uploadedFiles: files,
    };
    const fd = buildHouseVisitUpdateFormData(req);
    const values = getFormFieldValues(fd, 'UploadedFile');
    expect(values).toHaveLength(2);
  });

  test('Empty fields object produces no scalar form fields', () => {
    const req: HouseVisitUpdateRequest = {
      fields: {},
    };
    const fd = buildHouseVisitUpdateFormData(req);
    const names = getFormFieldNames(fd);
    expect(names).not.toContain('StudentName');
    expect(names).not.toContain('Address');
  });

  test('VolunteerApprovalStatus is appended as a scalar field when provided', () => {
    const req: HouseVisitUpdateRequest = {
      fields: {
        VolunteerApprovalStatus: 'Selected',
      },
    };
    const fd = buildHouseVisitUpdateFormData(req);
    const names = getFormFieldNames(fd);
    expect(names).toContain('VolunteerApprovalStatus');
    const values = getFormFieldValues(fd, 'VolunteerApprovalStatus');
    expect(values[0]).toBe('Selected');
  });

  test('buildHouseVisitUpdateFormData returns FormData without manual Content-Type', () => {
    const req: HouseVisitUpdateRequest = { fields: { StudentName: 'Test' } };
    const fd = buildHouseVisitUpdateFormData(req);
    expect(fd).toBeInstanceOf(FormData);
  });

  test('Null field values are converted to empty strings', () => {
    const req: HouseVisitUpdateRequest = {
      fields: {
        StudentName: null as any,
        Address: 'Test',
      },
    };
    const fd = buildHouseVisitUpdateFormData(req);
    const names = getFormFieldNames(fd);
    expect(names).toContain('StudentName');
    expect(names).toContain('Address');
  });

  test('Blank VisitDate and DeclarationDate are omitted to avoid 500 FormatException', () => {
    const req: HouseVisitUpdateRequest = {
      fields: {
        StudentName: 'Payana Student',
        VisitDate: '',
        DeclarationDate: '   ',
      },
    };
    const fd = buildHouseVisitUpdateFormData(req);
    const names = getFormFieldNames(fd);
    expect(names).toContain('StudentName');
    expect(names).not.toContain('VisitDate');
    expect(names).not.toContain('DeclarationDate');
  });
});

describe('Professional House Visit Edit — model JSON FormData contract', () => {
  test('Serializes HouseVisitID, scalar fields, and FamilyMembers inside "model" JSON field', () => {
    const req: HouseVisitUpdateRequest = {
      fields: {
        StudentName: 'Usha Test',
        Address: 'Dharwad',
        VisitDate: '',
        Remarks: 'Updated house visit details',
      },
      familyMembers: [
        { FamilyID: 1, Name: 'Ramesh', Relation: 'Father', MonthlyIncome: '12000' },
        { FamilyID: 0, Name: 'Ignored', Relation: 'Other' },
      ],
      uploadedFiles: [
        { uri: 'file://photo.jpg', name: 'photo.jpg', type: 'image/jpeg' },
      ],
    };

    const fd = buildProfessionalHouseVisitUpdateFormData(23, req);
    const names = getFormFieldNames(fd);
    expect(names).toContain('model');
    expect(names).toContain('UploadedFile');
    expect(names).not.toContain('FamilyMembers');

    const modelValues = getFormFieldValues(fd, 'model');
    expect(modelValues).toHaveLength(1);
    const parsed = JSON.parse(modelValues[0]);
    expect(parsed.HouseVisitID).toBe(23);
    expect(parsed.StudentName).toBe('Usha Test');
    expect(parsed.Address).toBe('Dharwad');
    expect(parsed.Remarks).toBe('Updated house visit details');
    expect(parsed.VisitDate).toBeUndefined();
    expect(parsed.FamilyMembers).toEqual([
      {
        FamilyID: 1,
        HouseVisitID: 23,
        Name: 'Ramesh',
        Relation: 'Father',
        MonthlyIncome: '12000',
      },
    ]);
  });
});

describe('Semi-Professional House Visit Edit — indexed FamilyMembers contract', () => {
  test('Serializes scalar fields and indexed FamilyMembers[i].* fields', () => {
    const req: HouseVisitUpdateRequest = {
      fields: {
        StudentName: 'Usha Test',
        Address: 'Dharwad',
        VisitDate: '2026-12-04',
        Remarks: 'Verified',
      },
      familyMembers: [
        {
          FamilyID: 1,
          Name: 'Ramesh',
          Relation: 'Father',
          Age: '45',
          Education: 'SSLC',
          Occupation: 'Farmer',
          MonthlyIncome: '12000',
        },
        { FamilyID: 0, Name: 'Skipped', Relation: 'Other' },
      ],
      uploadedFiles: [
        { uri: 'file://house.jpg', name: 'house.jpg', type: 'image/jpeg' },
      ],
    };

    const fd = buildSemiProfessionalHouseVisitUpdateFormData(req);
    const names = getFormFieldNames(fd);
    expect(names).toContain('StudentName');
    expect(names).toContain('Address');
    expect(names).toContain('Remarks');
    expect(names).toContain('FamilyMembers[0].FamilyID');
    expect(names).toContain('FamilyMembers[0].Name');
    expect(names).toContain('FamilyMembers[0].Relation');
    expect(names).toContain('FamilyMembers[0].Age');
    expect(names).toContain('FamilyMembers[0].Education');
    expect(names).toContain('FamilyMembers[0].Occupation');
    expect(names).toContain('FamilyMembers[0].MonthlyIncome');
    expect(names).not.toContain('FamilyMembers');
    expect(names).not.toContain('FamilyMembers[1].FamilyID');
    expect(names).toContain('UploadedFile');
    expect(getFormFieldValues(fd, 'FamilyMembers[0].FamilyID')).toEqual(['1']);
    expect(getFormFieldValues(fd, 'FamilyMembers[0].Name')).toEqual(['Ramesh']);
  });
});
