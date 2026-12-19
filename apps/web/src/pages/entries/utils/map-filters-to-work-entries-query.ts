import { localDateRange } from "@/lib/utils/local-date-range";
import { FilterState } from "@/modules/filters/filters.types";
import { IOrganizationWorkEntriesFiltersDto } from "@packages/types";

export const mapFiltersToOrganizationWorkEntriesQuery = (
  filters: FilterState
): IOrganizationWorkEntriesFiltersDto => {
  const dto: IOrganizationWorkEntriesFiltersDto = { search: filters.search };

  for (const filter of filters.filters) {
    switch (filter.column) {
      case "title":
        if (typeof filter.value === "string") {
          dto.title = filter.value;
        }
        break;

      case "hoursWorked": {
        if (typeof filter.value === "string") {
          dto.hoursWorked = parseFloat(filter.value);
        }
        break;
      }

      case "workPeriod":
        if (
          typeof filter.value === "object" &&
          filter.value !== null &&
          "from" in filter.value &&
          filter.value.from &&
          filter.value.to
        ) {
          const range = localDateRange(filter.value.from, filter.value.to);
          dto.workEntryStartedAt = range.from;
          dto.workEntryEndedAt = range.to;
        }
        break;
    }
  }

  return dto;
};
