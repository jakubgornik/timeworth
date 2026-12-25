import { useMemo, useState } from "react";
import {
  getDefaultConfig,
  getWeekDates,
  generateTimeSlots,
  formatDateForStorage,
} from "../utils/timetable-utils";
import {
  CellPosition,
  Event,
  TimetableCallbacks,
  TimetableConfig,
} from "../timetable.types";
import { startOfDay } from "date-fns";
interface UseTimetableStateProps {
  events: Event[];
  config?: Partial<TimetableConfig>;
  callbacks?: TimetableCallbacks;
  initialWeek?: Date;
}

export function useTimetableState({
  events,
  config,
  callbacks,
  initialWeek,
}: UseTimetableStateProps) {
  const timetableConfig = useMemo(() => {
    const merged = { ...getDefaultConfig(), ...config };
    return {
      ...merged,
      timeSlots: generateTimeSlots(
        merged.startHour,
        merged.endHour,
        merged.intervalMinutes || 15
      ),
    };
  }, [config]);

  const [currentWeek, setCurrentWeek] = useState(initialWeek || new Date());
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const [selectionStart, setSelectionStart] = useState<CellPosition | null>(
    null
  );
  const [selectionEnd, setSelectionEnd] = useState<CellPosition | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [isEventDialogOpened, setIsEventDialogOpened] = useState(false);
  const [isNewEventDialogOpened, setIsNewEventDialogOpened] = useState(false);
  const [newEvent, setNewEvent] = useState<Omit<Event, "id">>({
    title: "",
    startTime: "",
    endTime: "",
    day: "",
    date: "",
    description: "",
    duration: 1,
  });

  const weekDates = useMemo(() => getWeekDates(currentWeek), [currentWeek]);
  const currentWeekEvents = useMemo(() => {
    const dates = new Set(weekDates.map(formatDateForStorage));
    return events.filter((event) => dates.has(event.date));
  }, [events, weekDates]);

  const navigateWeek = (direction: "prev" | "next") => {
    const newDate = new Date(currentWeek);
    newDate.setDate(currentWeek.getDate() + (direction === "next" ? 7 : -7));
    setCurrentWeek(newDate);
  };

  const deleteEvent = (eventId: string) => {
    callbacks?.onEventDelete?.(eventId);
    setSelectedEvent(null);
    setIsEventDialogOpened(false);
  };

  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    setIsEventDialogOpened(true);
  };

  const addNewEvent = () => {
    const today = startOfDay(new Date());
    const todayString = formatDateForStorage(today);
    const dayName = today.toLocaleDateString("en-US", { weekday: "long" });

    // Reset new event state
    setNewEvent({
      title: "",
      startTime: timetableConfig.timeSlots[0],
      endTime: timetableConfig.timeSlots[1],
      day: dayName,
      date: todayString,
      description: "",
      duration: 1,
    });
    setIsNewEventDialogOpened(true);
  };

  return {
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
    setSelectedEvent,
    setIsSelecting,
    setSelectionStart,
    setSelectionEnd,
    setNewEvent,
  };
}
