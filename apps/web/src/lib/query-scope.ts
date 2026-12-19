import type { ICurrentUserDto } from "@packages/types";

export type Viewer = Pick<ICurrentUserDto, "id" | "organization"> | undefined;

export const viewerScope = (viewer: Viewer) =>
  [viewer?.organization?.id, viewer?.id] as const;
