import type {
  IGetFilteredWorkEntriesDto,
  IGetWorkEntriesQueryDto,
  IPaginatedOrganizationWorkEntriesQueryDto,
} from "@packages/types";
import { viewerScope, type Viewer } from "@/lib/query-scope";

const all = ["workEntries"] as const;

export const workEntryKeys = {
  all,
  weekly: (viewer: Viewer, query: IGetWorkEntriesQueryDto) =>
    [...all, ...viewerScope(viewer), "weekly", query] as const,
  organization: (
    viewer: Viewer,
    query: IPaginatedOrganizationWorkEntriesQueryDto
  ) => [...all, ...viewerScope(viewer), "organization", query] as const,
  filtered: (viewer: Viewer, query: IGetFilteredWorkEntriesDto) =>
    [...all, ...viewerScope(viewer), "filtered", query] as const,
};
