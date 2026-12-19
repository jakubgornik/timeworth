import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios/axios";
import { ICurrentUserDto } from "@packages/types";
import { userKeys } from "./user.keys";

export function useCurrentUser() {
  return useQuery<ICurrentUserDto, Error>({
    queryKey: userKeys.current(),
    queryFn: async () => {
      const res = await api.get<ICurrentUserDto>("/user/me", {
        withCredentials: true,
      });
      return res.data;
    },
  });
}
