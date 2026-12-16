/**
 * Contract Tests for Renewal PUC, Renewal Professional, and Renewal Payana
 * Approval & Edit APIs.
 */

jest.mock('@/api/client', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  },
}));

import api from '@/api/client';
import { renewalPayanaApprovalApi } from '@/api/approval/renewalPayanaApprovalApi';
import { renewalPayanaEditApi } from '@/api/approval/renewalPayanaEditApi';
import {
  createRenewalProfessionalStudent,
  getRenewalProfessionalDropdowns,
} from '@/api/forms/renewalProfessionalApi';
import { renewalProfessionalApprovalApi } from '@/api/approval/renewalProfessionalApprovalApi';
import { renewalProfessionalEditApi } from '@/api/approval/renewalProfessionalEditApi';
import { renewalPucApprovalApi } from '@/api/approval/renewalPucApprovalApi';
import { renewalPucEditApi } from '@/api/approval/renewalPucEditApi';

const mockGet = api.get as jest.MockedFunction<typeof api.get>;
const mockPost = api.post as jest.MockedFunction<typeof api.post>;
const mockPut = api.put as jest.MockedFunction<typeof api.put>;
const mockDelete = api.delete as jest.MockedFunction<typeof api.delete>;

describe('Renewal Approval & Edit APIs — Contract Tests', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('Renewal PUC Approval & Edit APIs', () => {
    it('fetches full list, imported list, approves, rejects, and soft-deletes', async () => {
      mockGet.mockResolvedValueOnce({
        data: { success: true, count: 1, data: [{ Id: 22, ApplicantName: 'Apekshaa', ApproveStatus: 'Approved' }] },
        status: 200,
        ok: true,
      });
      const list = await renewalPucApprovalApi.getFullList();
      expect(mockGet).toHaveBeenCalledWith('/renewalpuc/list');
      expect(list).toHaveLength(1);
      expect(list[0].Id).toBe(22);

      mockGet.mockResolvedValueOnce({
        data: { success: true, count: 1, data: [{ ImportID: 5, ApplicantName: 'Imported Student' }] },
        status: 200,
        ok: true,
      });
      const imported = await renewalPucApprovalApi.getImportedList();
      expect(mockGet).toHaveBeenCalledWith('/renewalpuc/import-grid');
      expect(imported[0].ImportID).toBe(5);

      mockPost.mockResolvedValueOnce({ data: { success: true, message: 'Approved' }, status: 200, ok: true });
      await renewalPucApprovalApi.approve(22, 'Verified');
      expect(mockPost).toHaveBeenCalledWith('/renewalpuc/approve/22', { Remark: 'Verified' });

      mockPost.mockResolvedValueOnce({ data: { success: true, message: 'Rejected' }, status: 200, ok: true });
      await renewalPucApprovalApi.rejectImported(5, 'Missing doc');
      expect(mockPost).toHaveBeenCalledWith('/renewalpuc/import-grid/reject/5', { Remark: 'Missing doc' });

      mockPost.mockResolvedValueOnce({ data: { success: true, message: 'Deleted' }, status: 200, ok: true });
      await renewalPucApprovalApi.delete(22);
      expect(mockPost).toHaveBeenCalledWith('/renewalpuc/delete/22');
    });

    it('fetches edit detail, districts, and posts multipart update with Id', async () => {
      mockGet.mockResolvedValueOnce({
        data: { success: true, data: { Id: 156, ApplicantName: 'John Doe' } },
        status: 200,
        ok: true,
      });
      const detail = await renewalPucEditApi.get(156);
      expect(mockGet).toHaveBeenCalledWith('/renewal-puc/156');
      expect(detail.ApplicantName).toBe('John Doe');

      mockGet.mockResolvedValueOnce({
        data: { success: true, data: [{ DistrictID: 1, DistrictName: 'Dharwad' }] },
        status: 200,
        ok: true,
      });
      const districts = await renewalPucEditApi.districts();
      expect(mockGet).toHaveBeenCalledWith('/renewal-puc/districts');
      expect(districts).toEqual([{ DistrictID: 1, DistrictName: 'Dharwad' }]);

      mockPost.mockResolvedValueOnce({
        data: { success: true, message: 'Renewal PUC Updated Successfully' },
        status: 200,
        ok: true,
      });
      const res = await renewalPucEditApi.update(156, { fields: { Taluk: 'Hubli' } });
      expect(mockPost).toHaveBeenCalledWith('/renewal-puc/update', expect.any(FormData));
      expect(res.success).toBe(true);
    });
  });

  describe('Renewal Professional Approval & Edit APIs', () => {
    it('fetches list, approves, rejects, and deletes via DELETE', async () => {
      mockGet.mockResolvedValueOnce({
        data: { success: true, data: [{ PRId: 49, ApplicantName: 'Arjun', ApproveStatus: 'Pending' }] },
        status: 200,
        ok: true,
      });
      const list = await renewalProfessionalApprovalApi.getFullList();
      expect(mockGet).toHaveBeenCalledWith('/professional-renewal1/list');
      expect(list[0].PRId).toBe(49);

      mockPost.mockResolvedValueOnce({ data: { success: true, message: 'Approved' }, status: 200, ok: true });
      await renewalProfessionalApprovalApi.approve(49, 'OK');
      expect(mockPost).toHaveBeenCalledWith('/professional-renewal1/approve/49', { Remark: 'OK' });

      mockDelete.mockResolvedValueOnce({ data: { success: true, message: 'Deleted' }, status: 200, ok: true });
      await renewalProfessionalApprovalApi.delete(49);
      expect(mockDelete).toHaveBeenCalledWith('/professional-renewal1/delete/49');
    });

    it('fetches professional renewal edit dropdowns and posts multipart update with PRId', async () => {
      mockGet.mockResolvedValueOnce({
        data: { success: true, data: [{ text: 'Dharwad', value: 'Dharwad' }] },
        status: 200,
        ok: true,
      });
      const districts = await renewalProfessionalEditApi.districts();
      expect(mockGet).toHaveBeenCalledWith('/edit-professional-renewal/districts');
      expect(districts).toEqual([{ label: 'Dharwad', value: 'Dharwad' }]);

      mockGet.mockResolvedValueOnce({
        data: { success: true, data: [{ text: 'Private', value: 'Private' }] },
        status: 200,
        ok: true,
      });
      const collegeTypes = await renewalProfessionalEditApi.collegeTypes();
      expect(mockGet).toHaveBeenCalledWith('/edit-professional-renewal/college-types');
      expect(collegeTypes).toEqual([{ label: 'Private', value: 'Private' }]);

      mockPost.mockResolvedValueOnce({
        data: { success: true, message: 'Professional Renewal Updated Successfully.' },
        status: 200,
        ok: true,
      });
      const res = await renewalProfessionalEditApi.update(49, { fields: { CollegeName: 'KLE' } });
      expect(mockPost).toHaveBeenCalledWith('/edit-professional-renewal/update', expect.any(FormData));
      expect(res.success).toBe(true);
    });

    it('routes Professional Renewal dropdowns and create to /professional-renewal1/*', async () => {
      mockGet.mockResolvedValueOnce({
        data: {
          success: true,
          districts: ['Dharwad', 'Belagavi'],
          collegeTypes: ['Government', 'Private'],
        },
        status: 200,
        ok: true,
      });
      const dd = await getRenewalProfessionalDropdowns();
      expect(mockGet).toHaveBeenCalledWith('/professional-renewal1/dropdowns');
      expect(dd.success).toBe(true);
      if (!dd.success) throw new Error(dd.message);
      expect(dd.data?.districts).toEqual([
        { value: 'Dharwad', label: 'Dharwad' },
        { value: 'Belagavi', label: 'Belagavi' },
      ]);
      expect(dd.data?.collegeTypes).toEqual([
        { value: 'Government', label: 'Government' },
        { value: 'Private', label: 'Private' },
      ]);

      const fd = new FormData();
      mockPost.mockResolvedValueOnce({
        data: { success: true, message: 'Submitted', PRId: 50 },
        status: 200,
        ok: true,
      });
      const created = await createRenewalProfessionalStudent(fd);
      expect(mockPost).toHaveBeenCalledWith('/professional-renewal1/create', fd);
      expect(created.success).toBe(true);
    });
  });

  describe('Renewal Payana Approval APIs', () => {
    it('fetches list & import-grid, approves/rejects via PUT, and deletes via DELETE', async () => {
      mockGet.mockResolvedValueOnce({
        data: { success: true, data: [{ PayanaRenewalId: 18, StudentName: 'Nisha test' }] },
        status: 200,
        ok: true,
      });
      const list = await renewalPayanaApprovalApi.getFullList();
      expect(mockGet).toHaveBeenCalledWith('/payana-renewal/list');
      expect(list[0].PayanaRenewalId).toBe(18);

      mockGet.mockResolvedValueOnce({
        data: { success: true, data: [{ ImportID: 3, StudentName: 'Imported Payana' }] },
        status: 200,
        ok: true,
      });
      const imported = await renewalPayanaApprovalApi.getImportedList();
      expect(mockGet).toHaveBeenCalledWith('/payana-renewal/import-grid');
      expect(imported[0].ImportID).toBe(3);

      mockPut.mockResolvedValueOnce({ data: { success: true, message: 'Approved' }, status: 200, ok: true });
      await renewalPayanaApprovalApi.approve(18, 'Done');
      expect(mockPut).toHaveBeenCalledWith('/payana-renewal/approve/18', { Remark: 'Done' });

      mockPut.mockResolvedValueOnce({ data: { success: true, message: 'Rejected' }, status: 200, ok: true });
      await renewalPayanaApprovalApi.rejectImported(3, 'Invalid');
      expect(mockPut).toHaveBeenCalledWith('/payana-renewal/import/3/reject', { Remark: 'Invalid' });

      mockDelete.mockResolvedValueOnce({ data: { success: true, message: 'Deleted' }, status: 200, ok: true });
      await renewalPayanaApprovalApi.delete(18);
      expect(mockDelete).toHaveBeenCalledWith('/payana-renewal/delete/18');

      mockPut.mockResolvedValueOnce({ data: { success: true, message: 'Approved Imported' }, status: 200, ok: true });
      await renewalPayanaApprovalApi.approveImported(3, 'Verified');
      expect(mockPut).toHaveBeenCalledWith('/payana-renewal/import/3/approve', { Remark: 'Verified' });
    });

    it('fetches Payana edit detail, dropdowns, and submits PUT multipart update', async () => {
      mockGet.mockResolvedValueOnce({
        data: { success: true, data: { PayanaRenewalId: 45, StudentName: 'Test Student' } },
        status: 200,
        ok: true,
      });
      const detail = await renewalPayanaEditApi.get(45);
      expect(mockGet).toHaveBeenCalledWith('/edit-renewal-payana/45');
      expect(detail.PayanaRenewalId).toBe(45);

      mockGet.mockResolvedValueOnce({
        data: {
          Districts: [{ DistrictID: 2, DistrictName: 'Dharwad' }],
          AreaTypes: [{ AreaTypeID: 1, AreaTypeName: 'Urban' }],
          Castes: [{ CasteCategoryID: 1, CasteCategoryName: 'GM' }],
          CollegeTypes: [{ CollegeTypeID: 2, CollegeTypeName: 'Government' }],
        },
        status: 200,
        ok: true,
      });
      const dropdowns = await renewalPayanaEditApi.dropdowns();
      expect(mockGet).toHaveBeenCalledWith('/edit-renewal-payana/dropdowns');
      expect(dropdowns.districts).toEqual([{ value: 2, label: 'Dharwad' }]);
      expect(dropdowns.areaTypes).toEqual([{ value: 1, label: 'Urban' }]);
      expect(dropdowns.castes).toEqual([{ value: 1, label: 'GM' }]);
      expect(dropdowns.collegeTypes).toEqual([{ value: 2, label: 'Government' }]);

      mockPut.mockResolvedValueOnce({
        data: { success: true, message: 'Updated successfully' },
        status: 200,
        ok: true,
      });
      const res = await renewalPayanaEditApi.update(45, {
        fields: {
          StudentName: 'Updated Student',
          District: 2,
          Percentage: 85.5,
        },
        files: {
          MarksheetFile: {
            uri: 'file:///tmp/marksheet.pdf',
            name: 'marksheet.pdf',
            type: 'application/pdf',
          } as any,
        },
      });
      expect(mockPut).toHaveBeenCalledWith('/edit-renewal-payana/update/45', expect.any(FormData));
      expect(res.success).toBe(true);
    });
  });
});
