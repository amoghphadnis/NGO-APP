import {
  getAvailableVolunteers,
  matchesCurrentVolunteer,
} from '@/components/volunteer/VolunteerPickerModal';
import { SelectListItemDto } from '@/types/payana';

const VOLUNTEERS: SelectListItemDto[] = [
  { Value: '10', Text: 'Rama (Dharwad)' },
  { Value: '11', Text: 'S R Bhosle (Hubballi)' },
  { Value: '12', Text: 'Veeru Uppin (Dharwad)' },
];

describe('VolunteerPickerModal helpers', () => {
  it('matches current volunteer ignoring case and extra whitespace', () => {
    expect(matchesCurrentVolunteer('Rama (Dharwad)', 'rama  (dharwad) ')).toBe(true);
    expect(matchesCurrentVolunteer('Veeru Uppin (Dharwad)', 'Rama (Dharwad)')).toBe(false);
    expect(matchesCurrentVolunteer('Rama (Dharwad)', null)).toBe(false);
  });

  it('keeps all volunteers sorted by taluka in assign mode', () => {
    const result = getAvailableVolunteers(VOLUNTEERS, 'assign', 'dharwad', 'Rama (Dharwad)');
    expect(result.map((v) => v.Value)).toEqual(['10', '12', '11']);
  });

  it('excludes the currently assigned volunteer in reassign mode while preserving Same Taluka sort', () => {
    const result = getAvailableVolunteers(VOLUNTEERS, 'reassign', 'dharwad', 'Rama (Dharwad)');
    expect(result.map((v) => v.Text)).toEqual([
      'Veeru Uppin (Dharwad)',
      'S R Bhosle (Hubballi)',
    ]);
  });

  it('returns empty list in reassign mode when only the current volunteer exists', () => {
    const result = getAvailableVolunteers(
      [{ Value: '10', Text: 'Rama (Dharwad)' }],
      'reassign',
      'Dharwad',
      'Rama (Dharwad)'
    );
    expect(result).toEqual([]);
  });

  it('excludes unique base-name volunteer when taluka suffix differs (e.g. sham (Dharwad) vs sham (Navalgund))', () => {
    const result = getAvailableVolunteers(
      [
        { Value: '1', Text: 'sham (Navalgund)' },
        { Value: '2', Text: 'Bhagya (Kundgol)' },
      ],
      'reassign',
      'Dharwad',
      'sham (Dharwad)'
    );
    expect(result).toEqual([{ Value: '2', Text: 'Bhagya (Kundgol)' }]);
  });
});
