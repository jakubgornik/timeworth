import { EventCard } from "./event-card";
import { SelectionOverlay } from "./selection-overlay";
import { TimeSlotCellProps } from "./timetable.types";

export function TimeSlotCell({
  day,
  timeSlot,
  slot,
  isSelecting,
  selectionInfo,
  onCellClick,
  onMouseEnter,
  onEventClick,
  cellHeight = 25,
}: TimeSlotCellProps) {
  return (
    <div
      key={`${day}-${timeSlot}`}
      className={`relative transition-all duration-200 select-none bg-background border-b border-l  p-1`}
      style={{ height: `${cellHeight}px` }}
      onMouseDown={(e) => onCellClick(day, timeSlot, e)}
      onMouseEnter={(e) => onMouseEnter(day, timeSlot, e)}
    >
      {selectionInfo?.day === day && selectionInfo.topTimeSlot === timeSlot && (
        <SelectionOverlay selectionInfo={selectionInfo} />
      )}
      {slot?.starts.map(({ event, width, left }) => (
        <EventCard
          key={event.id}
          event={event}
          width={width}
          left={left}
          isSelecting={isSelecting}
          overlappingCount={slot.count}
          onEventClick={onEventClick}
          cellHeight={cellHeight}
        />
      ))}
    </div>
  );
}
