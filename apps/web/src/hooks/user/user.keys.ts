import type { IPaginatedOrganizationUsersQueryDto } from "@packages/types";
import { viewerScope, type Viewer } from "@/lib/query-scope";

const all = ["users"] as const;

export const userKeys = {
  all,
  current: () => [...all, "current"] as const,
  managed: (viewer: Viewer, query: IPaginatedOrganizationUsersQueryDto) =>
    [...all, ...viewerScope(viewer), "managed", query] as const,
  listed: (viewer: Viewer) =>
    [...all, ...viewerScope(viewer), "listed"] as const,
};
