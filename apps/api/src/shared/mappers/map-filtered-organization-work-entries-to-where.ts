import { workEntryDateRange } from './work-entry-date-range';
import { Prisma } from '@packages/db';

interface FilteredWorkEntriesParams {
  from?: string;
  to?: string;
  year?: string;
}

export const mapFilteredWorkEntriesDtoToWhere = (
  filters: FilteredWorkEntriesParams,
): Prisma.WorkEntryWhereInput => {
  const where: Prisma.WorkEntryWhereInput = {};

  if (filters.from && filters.to) {
    where.startedAt = workEntryDateRange(filters.from, filters.to);
  } else if (filters.year) {
    where.startedAt = workEntryDateRange(
      `${filters.year}-01-01`,
      `${filters.year}-12-31`,
    );
  }

  return where;
};
