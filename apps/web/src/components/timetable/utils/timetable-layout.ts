import type { Event, SlotLayout } from "../timetable.types";

export function buildTimetableLayout(events: Event[], timeSlots: string[]) {
  const indices = new Map(timeSlots.map((time, index) => [time, index]));
  const days = new Map<string, Event[][]>();

  for (const event of events) {
    const start = indices.get(event.startTime);
    if (start === undefined) continue;
    let slots = days.get(event.day);
    if (!slots) {
      slots = timeSlots.map(() => []);
      days.set(event.day, slots);
    }
    slots[start].push(event);
  }

  const layout = new Map<string, SlotLayout[]>();
  for (const [day, starts] of days) {
    layout.set(day, layoutDay(starts));
  }
  return layout;
}

function layoutDay(starts: Event[][]): SlotLayout[] {
  const slots: SlotLayout[] = starts.map(() => ({ starts: [], count: 0 }));
  const endings: number[][] = starts.map(() => []);
  const free: number[] = [];
  let columns = 0;
  let group: { event: Event; start: number; column: number }[] = [];

  // Use one width for a connected group, even when its peak overlap occurs later.
  function finishGroup() {
    for (const { event, start, column } of group) {
      slots[start].starts.push({
        event,
        width: `${100 / columns}%`,
        left: `${(100 * column) / columns}%`,
      });
    }
    group = [];
    columns = 0;
    free.length = 0;
  }

  for (const [start, events] of starts.entries()) {
    // Release columns before processing adjacent events at the same time.
    for (const column of endings[start]) free.push(column);
    if (columns && free.length === columns) finishGroup();

    events.sort((a, b) => b.duration - a.duration || a.id.localeCompare(b.id));
    for (const event of events) {
      const column = free.pop() ?? columns++;
      group.push({ event, start, column });
      endings[start + event.duration]?.push(column);
    }
    slots[start].count = columns - free.length;
  }
  finishGroup();
  return slots;
}
