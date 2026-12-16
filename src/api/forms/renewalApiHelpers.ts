/**
 * Shared response & error helpers for Renewal Approval and Edit APIs.
 */

import { ApprovalMutationResponse } from '@/types/approval';

export function unwrapArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate = obj.data ?? obj.Data ?? obj.items ?? obj.Items;
    if (Array.isArray(candidate)) return candidate as T[];
  }
  return [];
}

export function unwrapObject<T>(payload: unknown): T {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (obj.success === false || obj.Success === false) {
      throw new Error(String(obj.message ?? obj.Message ?? 'Request failed.'));
    }
    if (obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)) {
      return obj.data as T;
    }
    if (obj.Data && typeof obj.Data === 'object' && !Array.isArray(obj.Data)) {
      return obj.Data as T;
    }
  }
  return payload as T;
}

export function assertMutationSuccess(
  payload: unknown,
  fallbackMessage: string
): ApprovalMutationResponse {
  const data = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
  const success = Boolean(data.success ?? data.Success ?? true);
  const message = String(data.message ?? data.Message ?? fallbackMessage);
  if (!success) {
    throw new Error(message || fallbackMessage);
  }
  return { ...data, success, message };
}
