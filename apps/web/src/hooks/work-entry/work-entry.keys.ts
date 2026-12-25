import type {
  IGetWorkEntriesQueryDto,
  IWorkEntryHeatmapQuery,
  IPaginatedOrganizationWorkEntriesQueryDto,
} from "@packages/types";
import { viewerScope, type Viewer } from "@/lib/query-scope";

type FilteredQuery = { selectedUserId?: string; from: string; to: string };

const all = ["workEntries"] as const;

export const workEntryKeys = {
  all,
  weekly: (viewer: Viewer, query: IGetWorkEntriesQueryDto) =>
    [...all, ...viewerScope(viewer), "weekly", query] as const,
  organization: (
    viewer: Viewer,
    query: IPaginatedOrganizationWorkEntriesQueryDto
  ) => [...all, ...viewerScope(viewer), "organization", query] as const,
  heatmap: (viewer: Viewer, query: IWorkEntryHeatmapQuery) =>
    [...all, ...viewerScope(viewer), "heatmap", query] as const,
  filtered: (viewer: Viewer, query: FilteredQuery) =>
    [...all, ...viewerScope(viewer), "filtered", query] as const,
};
