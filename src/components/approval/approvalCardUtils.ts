export interface ApprovalStatusBadge {
  label: string;
  bg: string;
  fg: string;
  border: string;
  isApproved: boolean;
  isRejected: boolean;
}

export function formatStudentTitleCase(name: string | null | undefined): string {
  const trimmed = name?.trim();
  if (!trimmed) return 'Unknown';
  return trimmed
    .toLowerCase()
    .split(/\s+/)
    .map((word) =>
      word.replace(/(^|[.\-'])([a-z])/g, (_, sep: string, ch: string) => `${sep}${ch.toUpperCase()}`)
    )
    .join(' ');
}

export function formatDisplayDate(raw: string | null | undefined): string {
  if (!raw) return '—';
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }
  return raw;
}

export function formatCurrency(val: number | string | null | undefined): string {
  if (val === null || val === undefined || val === '') return '—';
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val);
  return `₹${num.toLocaleString('en-IN')}`;
}

export function strOrNull(val: string | number | null | undefined): string | null {
  if (val === null || val === undefined) return null;
  const s = String(val).trim();
  return s.length > 0 ? s : null;
}

export function parseNumericValue(val: number | string | null | undefined): number | null {
  if (val === null || val === undefined || val === '') return null;
  const cleaned = typeof val === 'string' ? val.replace(/[%,₹\s]/g, '').trim() : val;
  if (cleaned === '') return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function formatPercentage(val: number | string | null | undefined): string {
  const raw = strOrNull(val);
  if (!raw) return '—';
  return raw.includes('%') ? raw : `${raw}%`;
}

export function splitCommaPaths(val: string | null | undefined): string[] {
  if (!val) return [];
  return val
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
}

export function normalizeApprovalStatus(
  status: string | null | undefined
): 'Pending' | 'Approved' | 'Rejected' {
  const lower = (status || '').trim().toLowerCase();
  if (lower === 'approved') return 'Approved';
  if (lower === 'rejected') return 'Rejected';
  return 'Pending';
}

export function getApprovalStatusBadge(statusRaw: string | null | undefined): ApprovalStatusBadge {
  const trimmed = (statusRaw || '').trim();
  const lower = trimmed.toLowerCase();
  if (lower === 'approved') {
    return {
      label: 'Approved',
      bg: '#E8F5E9',
      fg: '#2E7D32',
      border: '#BBF7D0',
      isApproved: true,
      isRejected: false,
    };
  }
  if (lower === 'rejected') {
    return {
      label: 'Rejected',
      bg: '#FEE2E2',
      fg: '#B91C1C',
      border: '#FECACA',
      isApproved: false,
      isRejected: true,
    };
  }
  return {
    label: trimmed || 'Pending',
    bg: '#FEF3C7',
    fg: '#B45309',
    border: '#FDE68A',
    isApproved: false,
    isRejected: false,
  };
}
