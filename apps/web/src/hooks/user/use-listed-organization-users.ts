import api from "@/lib/axios/axios";
import { SelectedUser } from "@packages/types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "./use-current-user";
import { userKeys } from "./user.keys";

export const useListedOrganizationUsers = () => {
  const { data: currentUser } = useCurrentUser();
  return useQuery({
    queryKey: userKeys.listed(currentUser),
    queryFn: async () => {
      const res = await api.get<SelectedUser[]>(
        "user/listed-organization-users",
        {
          withCredentials: true,
        }
      );
      return res.data;
    },
    enabled: currentUser?.role === "MANAGER",
    placeholderData: keepPreviousData,
  });
};
