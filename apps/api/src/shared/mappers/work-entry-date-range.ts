// Timestamps already include the viewer's day boundaries. Date-only inputs
// have no timezone, so interpret them as inclusive UTC calendar dates.
export function workEntryDateRange(from: string, to: string) {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
  return {
    gte: new Date(dateOnly.test(from) ? `${from}T00:00:00.000Z` : from),
    lte: new Date(dateOnly.test(to) ? `${to}T23:59:59.999Z` : to),
  };
}
