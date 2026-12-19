import { viewerScope, type Viewer } from "@/lib/query-scope";

const all = ["organization"] as const;

export const organizationKeys = {
  all,
  details: (viewer: Viewer) => [...all, ...viewerScope(viewer)] as const,
};
