import { useQuery } from "@tanstack/react-query";
import type { IWorkEntryDaySummary } from "@packages/types";
import { useCurrentUser } from "@/hooks/user/use-current-user";
import api from "@/lib/axios/axios";
import { workEntryKeys } from "./work-entry.keys";

export function useWorkEntryHeatmap(year: number, selectedUserId?: string) {
  const { data: viewer } = useCurrentUser();
  const params = { year, selectedUserId };

  return useQuery({
    queryKey: workEntryKeys.heatmap(viewer, params),
    enabled: viewer?.role === "MANAGER" && !!viewer.organization,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<IWorkEntryDaySummary[]>(
        "work-entry/heatmap",
        { params, signal, withCredentials: true }
      );
      return data;
    },
  });
}
