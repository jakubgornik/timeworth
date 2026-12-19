import { endOfDay, startOfDay } from "date-fns";

// Resolve both calendar boundaries locally before converting to UTC.
// A day that crosses a daylight saving transition can be 23 or 25 hours.
export const localDateRange = (from: Date, to: Date) => ({
  from: startOfDay(from).toISOString(),
  to: endOfDay(to).toISOString(),
});
