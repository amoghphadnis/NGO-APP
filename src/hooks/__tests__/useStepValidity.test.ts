import { z } from 'zod';
import { useStepValidity } from '@/hooks/useStepValidity';

const sampleSchema = z.object({
  studentName: z.string().min(1),
  districtID: z.number().min(1),
  otherDistrict: z.string().optional(),
}).refine((data) => data.districtID !== 11 || !!data.otherDistrict?.trim(), {
  path: ['otherDistrict'],
});

describe('useStepValidity', () => {
  it('returns false when required fields are empty without mutating errors', () => {
    const watch = (() => ({ studentName: '', districtID: 0, otherDistrict: '' })) as any;
    expect(useStepValidity(sampleSchema, watch)).toBe(false);
  });

  it('returns true immediately on mount when pre-filled values are valid', () => {
    const watch = (() => ({ studentName: 'Asha', districtID: 1, otherDistrict: '' })) as any;
    expect(useStepValidity(sampleSchema, watch)).toBe(true);
  });

  it('respects conditional refinements cleanly', () => {
    const watchMissingOther = (() => ({
      studentName: 'Asha',
      districtID: 11,
      otherDistrict: '',
    })) as any;
    const watchWithOther = (() => ({
      studentName: 'Asha',
      districtID: 11,
      otherDistrict: 'Belagavi',
    })) as any;

    expect(useStepValidity(sampleSchema, watchMissingOther)).toBe(false);
    expect(useStepValidity(sampleSchema, watchWithOther)).toBe(true);
  });
});
