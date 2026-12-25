export interface Event {
  id: string;
  title: string;
  day: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  description?: string;
}

export interface TimetableCallbacks {
  onEventCreate?: (event: Omit<Event, "id" | "color">) => void;
  onEventDelete?: (eventId: string) => void;
  onEventClick?: (event: Event) => void;
  onWeekChange?: (direction: "prev" | "next", currentWeek: Date) => void;
}

export interface TimetableConfig {
  timeSlots: string[];
  daysOfWeek: string[];
  startHour?: number;
  endHour?: number;
  intervalMinutes?: number;
}

export interface SlotLayout {
  count: number;
  starts: { event: Event; width: string; left: string }[];
}

interface BaseTimetableProps {
  isSelecting: boolean;
  selectionInfo: { duration: number; topTimeSlot: string; day: string } | null;
  onCellClick: (day: string, timeSlot: string, e: React.MouseEvent) => void;
  onMouseEnter: (day: string, timeSlot: string, e: React.MouseEvent) => void;
  onEventClick: (event: Event, e: React.MouseEvent) => void;
}

export interface TimetableGridProps extends BaseTimetableProps {
  timeSlots: string[];
  daysOfWeek: string[];
  weekDates: Date[];
  layout: Map<string, SlotLayout[]>;
  intervalMinutes?: number;
}

export interface TimeSlotCellProps extends BaseTimetableProps {
  day: string;
  timeSlot: string;
  slot?: SlotLayout;
  cellHeight?: number;
}

export interface TimePeriod {
  from: Date;
  to: Date;
}

export interface CellPosition {
  day: string;
  timeSlot: string;
}
