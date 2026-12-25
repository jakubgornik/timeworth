import { Timetable } from "@/components/timetable/timetable";
import {
  TimePeriod,
  TimetableCallbacks,
} from "@/components/timetable/timetable.types";
import {
  combineDateAndTime,
  formatEventTimeToLocal,
} from "@/components/timetable/utils/timetable-utils";
import { useMemo, useState } from "react";
import { useCreateWorkEntry } from "@/hooks/work-entry/use-create-work-entry";
import { ICreateWorkEntryDto } from "@packages/types";
import { useGetWorkEntries } from "@/hooks/work-entry/use-get-work-entries";
import { useDeleteWorkEntry } from "@/hooks/work-entry/use-delete-work-entry";

const config = { startHour: 8, endHour: 20, intervalMinutes: 15 };

export default function WorkEntriesTimetable() {
  const [currentWeek, setCurrentWeek] = useState<TimePeriod>();
  const { data: workEntries, isLoading } = useGetWorkEntries({
    currentWeek,
  });
  const { mutate: createWorkEntry } = useCreateWorkEntry();
  const { mutate: deleteWorkEntry } = useDeleteWorkEntry();

  const callbacks: TimetableCallbacks = {
    onEventCreate: (newEvent) => {
      const payload: ICreateWorkEntryDto = {
        title: newEvent.title,
        startedAt: combineDateAndTime(newEvent.date, newEvent.startTime),
        endedAt: combineDateAndTime(newEvent.date, newEvent.endTime),
        description: newEvent.description,
      };
      createWorkEntry(payload);
    },
    onEventDelete: (eventId) => {
      deleteWorkEntry(eventId);
    },
  };

  const localizedWorkEntries = useMemo(
    () =>
      workEntries?.map((ev) => ({
        ...ev,
        startTime: formatEventTimeToLocal(ev.date, ev.startTime),
        endTime: formatEventTimeToLocal(ev.date, ev.endTime),
      })) ?? [],
    [workEntries]
  );

  return (
    <Timetable
      events={localizedWorkEntries}
      callbacks={callbacks}
      loading={isLoading}
      config={config}
      setCurrentWeek={setCurrentWeek}
    />
  );
}
