/**
 * Professional Format 1.1 Student API (After Login)
 * Handles Format 1.1 internal scholarship form API interactions.
 *
 * Create:     POST /api/students/professional/create     (multipart/form-data)
 * Dropdowns:  GET  /api/students/professional/dropdowns
 */

import api from '../client';
import { normalizeApiError, normalizeApiResponse, NormalizedApiResponse } from '../transformers/normalizeApiResponse';
import { NormalizedDropdowns, normalizePUCDropdowns } from '../transformers/normalizeDropdowns';

const CREATE_URL = '/students/professional/create';
const DROPDOWNS_URL = '/students/professional/dropdowns';

/**
 * Creates a new Professional Format 1.1 student application
 * POST /api/students/professional/create (multipart/form-data)
 */
export async function createProfessionalFormat11Student(
  formData: FormData
): Promise<NormalizedApiResponse<any>> {
  try {
    const response = await api.post(CREATE_URL, formData);
    return normalizeApiResponse(response.data);
  } catch (error: any) {
    return normalizeApiError(error);
  }
}

/**
 * Gets Professional Format 1.1 dropdown data
 * GET /api/students/professional/dropdowns
 */
export async function getProfessionalFormat11Dropdowns(): Promise<
  NormalizedApiResponse<NormalizedDropdowns>
> {
  try {
    const response = await api.get(DROPDOWNS_URL);
    const dropdownData = response.data.Data || response.data;
    const normalizedDropdowns = normalizePUCDropdowns(dropdownData);

    return {
      success: true,
      data: normalizedDropdowns,
      message: response.data.Message || response.data.message || 'Success',
    };
  } catch (error: any) {
    return normalizeApiError(error);
  }
}
