import type { IPaginatedStorageFileQueryDto } from "@packages/types";

const all = ["storage"] as const;
const userFiles = (userId: string | undefined) =>
  [...all, userId, "files"] as const;

export const storageKeys = {
  all,
  userFiles,
  files: (userId: string | undefined, query: IPaginatedStorageFileQueryDto) =>
    [...userFiles(userId), query] as const,
};
