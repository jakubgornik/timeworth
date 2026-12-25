export interface DayData {
  date: Date;
  hours: number;
  level: number;
  sessionCount: number;
}

export interface Statistics {
  totalDaysWorked: number;
  totalHours: number;
  averageHours: number;
  longestStreak: number;
}

export interface MonthPosition {
  month: string;
  position: number;
  width: number;
}
