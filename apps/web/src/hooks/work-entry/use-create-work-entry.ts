import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios/axios";
import { ICreateWorkEntryDto } from "@packages/types";
import { useNotification } from "../use-notification";
import { workEntryKeys } from "./work-entry.keys";

export function useCreateWorkEntry() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (data: ICreateWorkEntryDto) => {
      const res = await api.post(
        "/work-entry",
        {
          ...data,
          timezone:
            data.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        { withCredentials: true }
      );
      return res.data;
    },
    onSuccess: () => {
      showSuccess("Successfully created work entry");
      queryClient.invalidateQueries({ queryKey: workEntryKeys.all });
    },
    onError: () => {
      showError("Failed to create work entry");
    },
  });
}
