import { mapFilteredWorkEntriesDtoToWhere } from './map-filtered-organization-work-entries-to-where';
import { mapOrganizationWorkEntriesFiltersDtoToWhere } from './map-organization-work-entries-filters-dto-to-where';

describe('work entry calendar filters', () => {
  it.each([
    [
      '2026-07-01T00:00:00+02:00',
      '2026-07-01T23:59:59.999+02:00',
      '2026-06-30T22:00:00Z',
      '2026-07-01T21:59:59.999Z',
    ],
    [
      '2026-03-28T23:00:00Z',
      '2026-03-29T21:59:59.999Z',
      '2026-03-28T23:00:00Z',
      '2026-03-29T21:59:59.999Z',
    ],
    [
      '2026-11-01T00:00:00-07:00',
      '2026-11-01T23:59:59.999-08:00',
      '2026-11-01T07:00:00Z',
      '2026-11-02T07:59:59.999Z',
    ],
    [
      '2026-07-01',
      '2026-07-01',
      '2026-07-01T00:00:00Z',
      '2026-07-01T23:59:59.999Z',
    ],
  ])('preserves the selected day from %s to %s', (from, to, start, end) => {
    expect(mapFilteredWorkEntriesDtoToWhere({ from, to })).toEqual({
      startedAt: { gte: new Date(start), lte: new Date(end) },
    });
    expect(
      mapOrganizationWorkEntriesFiltersDtoToWhere({
        workEntryStartedAt: from,
        workEntryEndedAt: to,
      }),
    ).toEqual({
      startedAt: { lte: new Date(end) },
      endedAt: { gt: new Date(start) },
    });
  });

  it('keeps the UTC year fallback for year-only requests', () => {
    expect(mapFilteredWorkEntriesDtoToWhere({ year: '2026' })).toEqual({
      startedAt: {
        gte: new Date('2026-01-01T00:00:00Z'),
        lte: new Date('2026-12-31T23:59:59.999Z'),
      },
    });
  });
});
