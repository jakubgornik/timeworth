import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  IGetFilteredWorkEntriesDto,
  IWorkEntryDtoWithUser,
} from "@packages/types";
import api from "@/lib/axios/axios";
import { useCurrentUser } from "@/hooks/user/use-current-user";
import { localDateRange } from "@/lib/utils/local-date-range";
import { workEntryKeys } from "./work-entry.keys";

export const useGetFilteredWorkEntries = (
  query: IGetFilteredWorkEntriesDto
) => {
  const { selectedUserId, filter } = query;
  const { data: currentUser } = useCurrentUser();

  const range =
    filter.type === "year"
      ? localDateRange(new Date(filter.year, 0, 1), new Date(filter.year, 11, 31))
      : localDateRange(filter.from, filter.to);
  const filteredQuery = { selectedUserId, ...range };

  return useQuery({
    queryKey: workEntryKeys.filtered(currentUser, filteredQuery),
    queryFn: async () => {
      const res = await api.get<IWorkEntryDtoWithUser[]>(
        "work-entry/filtered",
        {
          params: filteredQuery,
          withCredentials: true,
        }
      );

      return res.data;
    },
    enabled:
      currentUser?.role === "MANAGER" &&
      (filter.type === "dateRange" || filter.type === "year"),
    placeholderData: keepPreviousData,
  });
};
