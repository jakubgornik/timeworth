import { subMonths } from "date-fns";

export const DEFAULT_DATE_RANGE = {
  from: subMonths(new Date(), 3),
  to: new Date(),
};

export const CHART_COLORS = {
  PRIMARY: "#f5f5f5",
  SECONDARY: "#673147",
  GRID: "rgba(255,255,255,0.08)",
  AXIS: "rgba(255,255,255,0.6)",
} as const;

export const CHART_CONFIG = {
  HEIGHT: 400,
  BAR_RADIUS: [6, 6, 0, 0] as [number, number, number, number],
  BAR_MAX_SIZE: 60,
  LINE_WIDTH: 3,
  DOT_SIZE: 4,
  ACTIVE_DOT_SIZE: 6,
  ANIMATION_DURATION: 800,
  TREND_ANIMATION_DURATION: 1000,
} as const;

export const TOOLTIP_STYLES = {
  content: {
    backgroundColor: "rgba(32, 33, 36, 0.95)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "8px",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
    padding: "16px",
    minWidth: "220px",
    backdropFilter: "blur(8px)",
  },
  label: {
    color: "rgba(255,255,255,0.9)",
    fontWeight: "600",
    fontSize: "16px",
    marginBottom: "12px",
  },
} as const;

export const formatHoursAndMinutes = (decimalHours: number): string => {
  const hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);

  if (hours === 0 && minutes === 0) return "0 minutes";
  if (hours === 0) return `${minutes} minutes`;
  if (minutes === 0) return `${hours} hours`;
  return `${hours} hours ${minutes} minutes`;
};
