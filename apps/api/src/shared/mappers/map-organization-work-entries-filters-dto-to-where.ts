import { workEntryDateRange } from './work-entry-date-range';
import { Prisma } from '@packages/db';
import { OrganizationWorkEntriesFiltersDto } from 'src/modules/work-entry/dto/organization-work-entries-filters.dto';

export const mapOrganizationWorkEntriesFiltersDtoToWhere = (
  filters?: OrganizationWorkEntriesFiltersDto,
  search = filters?.search,
): Prisma.WorkEntryWhereInput => {
  const where: Prisma.WorkEntryWhereInput = {};

  if (search) {
    where.AND = [
      {
        title: {
          contains: search,
          mode: 'insensitive',
        },
      },
    ];
  }

  if (filters?.title) {
    where.title = {
      contains: filters.title,
      mode: 'insensitive',
    };
  }

  if (filters?.hoursWorked != null) {
    where.hoursWorked = filters.hoursWorked;
  }

  if (filters?.workEntryStartedAt && filters?.workEntryEndedAt) {
    const range = workEntryDateRange(
      filters.workEntryStartedAt,
      filters.workEntryEndedAt,
    );
    where.startedAt = { lte: range.lte };
    where.endedAt = { gt: range.gte };
  }

  return where;
};
