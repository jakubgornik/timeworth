import { WorkEntryTimeService } from './work-entry-time.service';

describe('WorkEntryTimeService', () => {
  const service = new WorkEntryTimeService();

  it.each([
    ['2026-01-05', '07:00'],
    ['2026-07-06', '06:00'],
  ])(
    'converts spreadsheet times on %s and accepts the full local window',
    (date, utcStart) => {
      const timezone = 'Europe/Warsaw';
      const startedAt = service.fromSpreadsheet(
        new Date(`${date}T08:00:00`),
        timezone,
      );
      const endedAt = service.fromSpreadsheet(`${date}T20:15:00`, timezone);
      expect(startedAt).toEqual(new Date(`${date}T${utcStart}:00Z`));
      expect(service.validatePeriod({ startedAt, endedAt, timezone })).toEqual({
        hoursWorked: 12.25,
        workDate: new Date(date),
      });
    },
  );

  it.each([
    ['07:45', '08:00', '08:00'],
    ['08:00', '20:30', '20:15'],
    ['08:01', '09:00', '15-minute'],
    ['08:00', '09:00:01', '15-minute'],
    ['08:00:00.001', '09:00', '15-minute'],
    ['08:00', '08:00', 'before'],
    ['invalid', '08:00', 'Invalid'],
  ])('rejects %s to %s', (start, end, reason) => {
    expect(() =>
      service.validatePeriod({
        startedAt: new Date(`2026-01-05T${start}Z`),
        endedAt: new Date(`2026-01-05T${end}Z`),
      }),
    ).toThrow(reason);
  });

  it('checks the local calendar day even when UTC crosses midnight', () => {
    const period = {
      startedAt: new Date('2026-01-04T23:00:00Z'),
      endedAt: new Date('2026-01-05T01:00:00Z'),
      timezone: 'Asia/Tokyo',
    };
    expect(service.validatePeriod(period)).toEqual({
      hoursWorked: 2,
      workDate: new Date('2026-01-05'),
    });
    expect(() =>
      service.validatePeriod({
        ...period,
        endedAt: new Date('2026-01-05T23:00:00Z'),
      }),
    ).toThrow('same day');
  });
});
