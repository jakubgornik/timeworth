import { BadRequestException, Injectable } from '@nestjs/common';
import { isSameDay } from 'date-fns';
import { fromZonedTime, toZonedTime } from 'date-fns-tz';
import { WorkEntryStartedAtBeforeEndedAt } from './exceptions/work-entry.exceptions';

interface WorkPeriod {
  startedAt: Date;
  endedAt: Date;
  timezone?: string;
}

@Injectable()
export class WorkEntryTimeService {
  // Excel dates represent wall-clock values. API timestamps already represent instants.
  fromSpreadsheet(value: unknown, timezone: string): Date {
    const local = value instanceof Date ? value : new Date(String(value));
    return fromZonedTime(local, timezone);
  }

  validatePeriod(
    { startedAt, endedAt, timezone = 'UTC' }: WorkPeriod,
    row?: number,
  ): { hoursWorked: number; workDate: Date } {
    const suffix = row === undefined ? '' : ` at row ${row}`;
    const start = toZonedTime(startedAt, timezone);
    const end = toZonedTime(endedAt, timezone);

    switch (true) {
      case isNaN(start.getTime()) || isNaN(end.getTime()):
        throw new BadRequestException(`Invalid datetime or timezone${suffix}`);
      case endedAt <= startedAt:
        throw row === undefined
          ? new WorkEntryStartedAtBeforeEndedAt()
          : new BadRequestException(
              `End time must be after start time${suffix}`,
            );
      case !isSameDay(start, end):
        throw new BadRequestException(
          `Start and end must be on the same day${suffix}`,
        );
      case start.getHours() < 8:
        throw new BadRequestException(
          `Start time cannot be earlier than 08:00${suffix}`,
        );
      case !this.isQuarterHour(start) || !this.isQuarterHour(end):
        throw new BadRequestException(
          `Start and end times must be in 15-minute intervals${suffix}`,
        );
      case end.getHours() * 60 + end.getMinutes() > 20 * 60 + 15:
        throw new BadRequestException(
          `End time cannot be later than 20:15${suffix}`,
        );
    }

    // Prisma represents a DATE as UTC midnight. Keep the employee's local calendar date.
    return {
      hoursWorked: (endedAt.getTime() - startedAt.getTime()) / 3_600_000,
      workDate: new Date(
        Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()),
      ),
    };
  }

  private isQuarterHour(date: Date): boolean {
    return (
      date.getMinutes() % 15 === 0 &&
      date.getSeconds() === 0 &&
      date.getMilliseconds() === 0
    );
  }
}
