import type { TimeFormat } from '../types/planner';

/**
 * Format a Date object into a local-timezone YYYY-MM-DD key.
 */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse a YYYY-MM-DD key into a local-timezone Date at noon (avoids DST shifts).
 */
export function fromDateKey(dateKey: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const year = Number(yearStr) || new Date().getFullYear();
  const month = Number(monthStr) || 1;
  const day = Number(dayStr) || 1;
  return new Date(year, month - 1, day, 12, 0, 0);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function addDays(dateKey: string, delta: number): string {
  const date = fromDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return toDateKey(date);
}

export function formatLongDate(dateKey: string): string {
  return fromDateKey(dateKey).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateKey: string): string {
  return fromDateKey(dateKey).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatMonthYear(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1, 12, 0, 0).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function getRelativeDayLabel(dateKey: string): string | null {
  const today = getTodayKey();
  if (dateKey === today) return 'Today';
  if (dateKey === addDays(today, 1)) return 'Tomorrow';
  if (dateKey === addDays(today, -1)) return 'Yesterday';
  return null;
}

export function formatMinutes(totalMinutes: number, format: TimeFormat): string {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  const minStr = String(minutes).padStart(2, '0');

  if (format === '24h') {
    return `${String(hours).padStart(2, '0')}:${minStr}`;
  }

  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${minStr} ${period}`;
}

export function formatHourLabel(hour: number, format: TimeFormat): string {
  if (format === '24h') {
    return `${String(hour).padStart(2, '0')}:00`;
  }
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour} ${period}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (rem === 0) return `${hrs}h`;
  return `${hrs}h ${rem}m`;
}

export function formatTotalHours(minutes: number): string {
  if (minutes === 0) return '0h';
  const hrs = minutes / 60;
  return Number.isInteger(hrs) ? `${hrs}h` : `${hrs.toFixed(1)}h`;
}

export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

export function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1, 12, 0, 0);
  const startWeekday = firstOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0, 12, 0, 0).getDate();
  const todayKey = getTodayKey();

  const cells: CalendarCell[] = [];

  // Leading days from previous month
  const prevMonthDays = new Date(year, monthIndex, 0, 12, 0, 0).getDate();
  for (let i = startWeekday - 1; i >= 0; i--) {
    const d = new Date(year, monthIndex - 1, prevMonthDays - i, 12, 0, 0);
    const key = toDateKey(d);
    cells.push({
      dateKey: key,
      dayNumber: d.getDate(),
      isCurrentMonth: false,
      isToday: key === todayKey,
    });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day, 12, 0, 0);
    const key = toDateKey(d);
    cells.push({
      dateKey: key,
      dayNumber: day,
      isCurrentMonth: true,
      isToday: key === todayKey,
    });
  }

  // Trailing days to complete 6 rows (42 cells) or 5 rows (35 cells)
  const targetCells = cells.length > 35 ? 42 : 35;
  let nextDay = 1;
  while (cells.length < targetCells) {
    const d = new Date(year, monthIndex + 1, nextDay, 12, 0, 0);
    const key = toDateKey(d);
    cells.push({
      dateKey: key,
      dayNumber: nextDay,
      isCurrentMonth: false,
      isToday: key === todayKey,
    });
    nextDay++;
  }

  return cells;
}

export function getUpcomingDateKeys(startDateKey: string, count: number): string[] {
  return Array.from({ length: count }, (_, idx) => addDays(startDateKey, idx));
}

export function formatSavedTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}
