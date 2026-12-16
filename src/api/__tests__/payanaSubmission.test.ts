import api, { ApiError } from '@/api/client';
import { createPayanaStudent } from '@/api/forms/payanaApi';
import { createRenewalPayanaStudent, getPayanaRenewalDropdowns } from '@/api/forms/renewalPayanaApi';
import { appendFileToFormData } from '@/submission/attachFiles';

jest.mock('@/api/client', () => {
  const actual = jest.requireActual('@/api/client');
  return {
    ...actual,
    __esModule: true,
    default: {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      patch: jest.fn(),
    },
  };
});

const mockGet = api.get as jest.Mock;
const mockPost = api.post as jest.Mock;

describe('Payana & Renewal Payana API contracts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('routes Renewal Payana dropdowns and create to /payana-renewal/*', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        districts: [{ Id: 1, Name: 'Dharwad' }],
        areaTypes: [{ Id: 1, Name: 'Urban' }],
        castes: [{ Id: 1, Name: 'GM' }],
        collegeTypes: [{ Id: 1, Name: 'Government' }],
        fatherOccupations: [{ Id: 1, Name: 'Farmer' }],
        motherOccupations: [{ Id: 3, Name: 'Home maker' }],
      },
    });
    const dropdownRes = await getPayanaRenewalDropdowns();
    expect(mockGet).toHaveBeenCalledWith('/payana-renewal/dropdowns');
    expect(dropdownRes.success).toBe(true);
    if (dropdownRes.success) {
      expect(dropdownRes.data?.districts).toHaveLength(1);
    }

    const fd = new FormData();
    fd.append('EmailId', 'test@example.com');
    fd.append('PayanaId', 'PAY001');
    mockPost.mockResolvedValueOnce({ data: { success: true, message: 'Submitted' } });
    const createRes = await createRenewalPayanaStudent(fd);
    expect(mockPost).toHaveBeenCalledWith('/payana-renewal/create', fd);
    expect(createRes.success).toBe(true);
  });

  it('falls back to JSON when /payana-students/create rejects multipart/form-data with 415', async () => {
    const fd = new FormData();
    fd.append('StudentName', 'Sandeep Pyati');
    fd.append('Email', 'sapyati.smtm@gmail.com');
    fd.append('ContactNumber', '6361737169');
    fd.append('IsAgreed', 'true');
    fd.append('latestmarkscard', new Blob(['pdf'], { type: 'application/pdf' }), 'marks.pdf');

    mockPost
      .mockRejectedValueOnce(
        new ApiError(
          "The request entity's media type 'multipart/form-data' is not supported for this resource.",
          415,
          { Message: "The request entity's media type 'multipart/form-data' is not supported for this resource." }
        )
      )
      .mockResolvedValueOnce({
        data: { success: true, message: 'Payana Student Application Submitted Successfully!' },
      });

    const result = await createPayanaStudent(fd);

    expect(mockPost).toHaveBeenNthCalledWith(1, '/payana-students/create', fd);
    expect(mockPost).toHaveBeenNthCalledWith(
      2,
      '/payana-students/create',
      expect.objectContaining({
        StudentName: 'Sandeep Pyati',
        Email: 'sapyati.smtm@gmail.com',
        ContactNumber: '6361737169',
        IsAgreed: true,
        latestmarkscard: 'marks.pdf',
      })
    );
    expect(result.success).toBe(true);
  });

  it('attaches native Blob/File on FormData without stringifying to [object Object]', () => {
    const fd = new FormData();
    const webBlob = new Blob(['hello'], { type: 'text/plain' });
    appendFileToFormData(fd, 'MarksheetFile', {
      uri: 'blob:http://localhost:8081/test',
      name: 'marks.txt',
      type: 'text/plain',
      webFile: webBlob,
    });

    const appended = fd.get('MarksheetFile');
    expect(appended).toBeInstanceOf(Blob);
    expect(String(appended)).not.toBe('[object Object]');
  });
});
