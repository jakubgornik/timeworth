import type React from "react";
import { useCallback, useEffect, useMemo } from "react";
import { buildTimetableLayout } from "./utils/timetable-layout";
import { TimetableHeader } from "./timetable-header";
import { TimetableGrid } from "./timetable-grid";
import { useTimetableState } from "./hooks/use-timetable-state";
import {
  formatDateForStorage,
  getDateRangeFromDates,
  getWeekRange,
} from "./utils/timetable-utils";
import { EventDetailsDialog } from "./dialogs/event-details-dialog";
import { NewEventDialog } from "./dialogs/new-event-dialog";
import {
  Event,
  TimePeriod,
  TimetableCallbacks,
  TimetableConfig,
} from "./timetable.types";

interface TimetableProps {
  events: Event[];
  config?: Partial<TimetableConfig>;
  callbacks?: TimetableCallbacks;
  currentWeek?: Date;
  loading?: boolean;
  setCurrentWeek?: React.Dispatch<React.SetStateAction<TimePeriod | undefined>>;
}

export function Timetable({
  events,
  config,
  callbacks,
  currentWeek,
  setCurrentWeek,
  loading,
}: TimetableProps) {
  const {
    isEventDialogOpened,
    setIsEventDialogOpened,
    isNewEventDialogOpened,

    setIsNewEventDialogOpened,
    selectedEvent,
    isSelecting,
    selectionStart,
    selectionEnd,
    newEvent,
    timetableConfig,
    weekDates,
    currentWeekEvents,
    navigateWeek,
    deleteEvent,
    handleEventClick,
    addNewEvent,

    setIsSelecting,
    setSelectionStart,
    setSelectionEnd,
    setNewEvent,
  } = useTimetableState({
    events,
    config,
    callbacks,
    initialWeek: currentWeek,
  });

  const handleCellClick = useCallback(
    (day: string, timeSlot: string, e: React.MouseEvent) => {
      if (isSelecting) return;

      const target = e.target as HTMLElement;
      const isClickingOnEvent = target.closest("[data-event-id]");

      if (isClickingOnEvent) return;

      e.preventDefault();
      setIsSelecting(true);
      setSelectionStart({ day, timeSlot });
      setSelectionEnd({ day, timeSlot });
    },
    [isSelecting, setIsSelecting, setSelectionStart, setSelectionEnd]
  );

  const handleMouseEnter = useCallback(
    (day: string, timeSlot: string, e: React.MouseEvent) => {
      if (isSelecting && selectionStart && selectionStart.day === day) {
        e.stopPropagation();
        setSelectionEnd({ day, timeSlot });
      }
    },
    [isSelecting, selectionStart, setSelectionEnd]
  );

  const handleMouseUp = useCallback(() => {
    if (isSelecting && selectionStart && selectionEnd) {
      const startIndex = timetableConfig.timeSlots.indexOf(
        selectionStart.timeSlot
      );
      const endIndex = timetableConfig.timeSlots.indexOf(selectionEnd.timeSlot);
      const minIndex = Math.min(startIndex, endIndex);
      const maxIndex = Math.max(startIndex, endIndex);
      const duration = maxIndex - minIndex + 1;
      const dayIndex = timetableConfig.daysOfWeek.indexOf(selectionStart.day);
      const eventDate = weekDates[dayIndex]
        ? formatDateForStorage(weekDates[dayIndex])
        : "";
      setNewEvent({
        title: "",
        day: selectionStart.day,
        date: eventDate,
        startTime: timetableConfig.timeSlots[minIndex],
        endTime:
          timetableConfig.timeSlots[maxIndex + 1] ||
          timetableConfig.timeSlots[maxIndex],
        description: "",
        duration,
      });
      setIsNewEventDialogOpened(true);
    }

    setIsSelecting(false);
    setSelectionStart(null);
    setSelectionEnd(null);
  }, [
    isSelecting,
    selectionStart,
    selectionEnd,
    timetableConfig,
    weekDates,
    setNewEvent,
    setIsNewEventDialogOpened,
    setIsSelecting,
    setSelectionStart,
    setSelectionEnd,
  ]);

  const selectionInfo = useMemo(() => {
    if (
      !isSelecting ||
      !selectionStart ||
      !selectionEnd ||
      selectionStart.day !== selectionEnd.day
    ) {
      return null;
    }

    const startIndex = timetableConfig.timeSlots.indexOf(
      selectionStart.timeSlot
    );
    const endIndex = timetableConfig.timeSlots.indexOf(selectionEnd.timeSlot);
    const minIndex = Math.min(startIndex, endIndex);
    const maxIndex = Math.max(startIndex, endIndex);

    return {
      duration: maxIndex - minIndex + 1,
      topTimeSlot: timetableConfig.timeSlots[minIndex],
      day: selectionStart.day,
    };
  }, [isSelecting, selectionStart, selectionEnd, timetableConfig.timeSlots]);

  const layout = useMemo(
    () => buildTimetableLayout(currentWeekEvents, timetableConfig.timeSlots),
    [currentWeekEvents, timetableConfig.timeSlots]
  );

  const memoizedWeekRange = useMemo(
    () => getDateRangeFromDates(weekDates),
    [weekDates]
  );

  useEffect(() => {
    if (!setCurrentWeek) return;

    setCurrentWeek((prev: { from: Date; to: Date } | undefined) => {
      if (
        prev?.from.getTime() === memoizedWeekRange.from.getTime() &&
        prev?.to.getTime() === memoizedWeekRange.to.getTime()
      ) {
        return prev;
      }
      return memoizedWeekRange;
    });
  }, [memoizedWeekRange, setCurrentWeek]);

  const handleCreateEventFromForm = useCallback(
    (eventData: Omit<Event, "id" | "color">) => {
      callbacks?.onEventCreate?.(eventData);
      setIsNewEventDialogOpened(false);
    },
    [callbacks, setIsNewEventDialogOpened]
  );

  // TODO: better loading
  if (loading) {
    return (
      <div className="min-h-screen bg-accent text-secondary p-6 flex items-center justify-center">
        <div className="text-secondary">Loading timetable...</div>
      </div>
    );
  }

  return (
    <div className="text-secondary p-4">
      <div
        className="max-w-full mx-auto"
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="rounded-lg overflow-hidden shadow-2xl">
          <TimetableHeader
            weekRange={getWeekRange(weekDates)}
            onNavigateWeek={navigateWeek}
            onAddEvent={addNewEvent}
          />
          <div className="p-0">
            <TimetableGrid
              timeSlots={timetableConfig.timeSlots}
              daysOfWeek={timetableConfig.daysOfWeek}
              weekDates={weekDates}
              layout={layout}
              isSelecting={isSelecting}
              selectionInfo={selectionInfo}
              onCellClick={handleCellClick}
              onMouseEnter={handleMouseEnter}
              onEventClick={(event, e) => {
                e.stopPropagation();
                handleEventClick(event);
              }}
              intervalMinutes={timetableConfig.intervalMinutes}
            />
          </div>
        </div>
        <EventDetailsDialog
          open={isEventDialogOpened}
          onOpenChange={setIsEventDialogOpened}
          event={selectedEvent}
          onDeleteEvent={deleteEvent}
        />
        <NewEventDialog
          open={isNewEventDialogOpened}
          onOpenChange={setIsNewEventDialogOpened}
          newEvent={newEvent}
          onCreateEvent={handleCreateEventFromForm}
          intervalMinutes={timetableConfig.intervalMinutes}
          config={{ ...timetableConfig, weekDates }}
        />
      </div>
    </div>
  );
}
