/**
 * Payana Student API
 * Handles Payana New Student form submissions
 */

import { PayanaDistrictsResponse, SelectListItemDto } from '@/types/payana';
import api from '../client';
import { normalizeApiError, normalizeApiResponse, NormalizedApiResponse } from '../transformers/normalizeApiResponse';
import { NormalizedDropdowns, normalizePayanaDropdowns } from '../transformers/normalizeDropdowns';

/** Route prefix per PAYANA STUDENTS API CONTRACT (API_BASE_URL already ends with /api). */
const BASE_URL = '/payana-students';

function isUnsupportedMediaTypeError(error: any): boolean {
  const status = error?.response?.status;
  if (status === 415) return true;
  const msg = String(
    error?.response?.data?.Message ||
      error?.response?.data?.message ||
      error?.message ||
      ''
  ).toLowerCase();
  return msg.includes('media type') && msg.includes('not supported');
}

function formDataToJsonPayload(formData: FormData): Record<string, any> {
  const payload: Record<string, any> = {};
  const entries =
    typeof (formData as any)?.entries === 'function'
      ? Array.from((formData as any).entries() as Iterable<[string, any]>)
      : [];

  for (const [key, value] of entries) {
    if (value && typeof value === 'object') {
      payload[key] = typeof (value as any).name === 'string' ? (value as any).name : '';
    } else if (value === '[object Object]') {
      payload[key] = '';
    } else if (key === 'IsAgreed') {
      payload[key] = value === 'true' || value === true;
    } else {
      payload[key] = value;
    }
  }
  return payload;
}

/**
 * Creates a new Payana Student application
 * POST /api/payana-students/create (multipart/form-data per contract; falls back to JSON on HTTP 415)
 */
export async function createPayanaStudent(
  formData: FormData
): Promise<NormalizedApiResponse<undefined>> {

  try {
    const response = await api.post(`${BASE_URL}/create`, formData);

    return normalizeApiResponse<undefined>(response.data);
  } catch (error: any) {
    if (formData instanceof FormData && isUnsupportedMediaTypeError(error)) {
      try {
        const jsonPayload = formDataToJsonPayload(formData);
        const fallbackResponse = await api.post(`${BASE_URL}/create`, jsonPayload);
        return normalizeApiResponse<undefined>(fallbackResponse.data);
      } catch (fallbackError: any) {
        console.error(`[createPayanaStudent] JSON Fallback API Error:`, {
          status: fallbackError?.response?.status,
          message: fallbackError?.message,
        });
        return normalizeApiError(fallbackError);
      }
    }

    console.error(`[createPayanaStudent] API Error:`, {
      status: error.response?.status,
      message: error.message,
    });
    return normalizeApiError(error);
  }
}

/**
 * Gets Payana district list
 * GET /api/payana-students/districts (JWT)
 */
export async function getPayanaDistricts(): Promise<NormalizedApiResponse<SelectListItemDto[]>> {
  try {
    const response = await api.get(`${BASE_URL}/districts`);
    const body = response.data as PayanaDistrictsResponse;
    return {
      success: true,
      data: body.data ?? [],
      message: 'Success',
    };
  } catch (error: any) {
    console.error('[getPayanaDistricts] Error:', error);
    return normalizeApiError(error);
  }
}

/**
 * Gets Payana dropdown data
 * GET /api/payana-students/dropdowns (public)
 */
export async function getPayanaDropdowns(): Promise<
  NormalizedApiResponse<NormalizedDropdowns>
> {
  try {
    const response = await api.get(`${BASE_URL}/dropdowns`);
    
    // Handle both wrapped (data.Data) and unwrapped (data) responses
    const dropdownData = response.data.Data || response.data;
    const normalizedDropdowns = normalizePayanaDropdowns(dropdownData);

    return {
      success: true,
      data: normalizedDropdowns,
      message: response.data.Message || response.data.message || 'Success',
    };
  } catch (error: any) {
    console.error('[getPayanaDropdowns] Error:', error);
    return normalizeApiError(error);
  }
}
