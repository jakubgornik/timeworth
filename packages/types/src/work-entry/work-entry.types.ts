import { IPaginatedQueryDto, ISearchDto } from "../utils/utils.types";

export interface IWorkEntryDto {
  id: string;
  title: string;
  startedAt: Date;
  endedAt: Date;
  description?: string | null;
  userId: string;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
  billable: boolean;
  approved: boolean;
  hourlyRate?: number | null;
  hoursWorked: number;
}

export interface ICreateWorkEntryDto extends Omit<
  IWorkEntryDto,
  | "id"
  | "createdAt"
  | "updatedAt"
  | "billable"
  | "approved"
  | "hourlyRate"
  | "hoursWorked"
  | "userId"
  | "organizationId"
> {
  timezone?: string;
}

interface TimePeriod {
  from: Date;
  to: Date;
}

export interface IWorkEntryToEventDto {
  id: string;
  title: string;
  day: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  description?: string;
}

export interface IGetWorkEntriesQueryDto {
  currentWeek?: TimePeriod;
}

export interface IOrganizationWorkEntriesFiltersDto extends ISearchDto {
  workEntryStartedAt?: string;
  workEntryEndedAt?: string;
  hoursWorked?: number;
  title?: string;
}

export type IPaginatedOrganizationWorkEntriesQueryDto =
  Partial<IOrganizationWorkEntriesFiltersDto> & IPaginatedQueryDto;

type WorkEntryFilterType =
  | { type: "dateRange"; from: Date; to: Date }
  | { type: "year"; year: number };

export interface IGetFilteredWorkEntriesDto {
  selectedUserId?: string;
  filter: WorkEntryFilterType;
}

export interface IWorkEntryDtoWithUser extends IWorkEntryDto {
  user: {
    id: string;
    email: string;
    name: string | null;
  };
}

export interface IWorkEntryHeatmapQuery {
  year: number;
  selectedUserId?: string;
}

export interface IWorkEntryDaySummary {
  date: string;
  hours: number;
  sessionCount: number;
}
