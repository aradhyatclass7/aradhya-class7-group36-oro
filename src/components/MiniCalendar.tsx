import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { DayPlan } from '../types/planner';
import { buildMonthGrid, formatMonthYear, fromDateKey } from '../utils/dateUtils';
import { hasDayContent } from '../utils/storage';

interface MiniCalendarProps {
  selectedDate: string;
  days: Record<string, DayPlan>;
  onSelectDate: (dateKey: string) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function MiniCalendar({ selectedDate, days, onSelectDate }: MiniCalendarProps) {
  const [viewYear, setViewYear] = useState(() => fromDateKey(selectedDate).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => fromDateKey(selectedDate).getMonth());

  // Sync displayed month when user navigates far away from the current month
  useEffect(() => {
    const d = fromDateKey(selectedDate);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }, [selectedDate]);

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="select-none">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
          {formatMonthYear(viewYear, viewMonth)}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="pb-1 text-[11px] font-medium text-slate-400 dark:text-slate-500"
          >
            {day}
          </div>
        ))}

        {cells.map((cell) => {
          const isSelected = cell.dateKey === selectedDate;
          const populated = hasDayContent(days[cell.dateKey]);
          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => onSelectDate(cell.dateKey)}
              aria-label={cell.dateKey}
              aria-pressed={isSelected}
              className={`relative mx-auto flex h-8 w-8 flex-col items-center justify-center rounded-md font-mono text-xs tabular-nums transition-colors ${
                isSelected
                  ? 'bg-blue-600 font-semibold text-white'
                  : cell.isToday
                    ? 'bg-slate-200/80 font-semibold text-slate-900 hover:bg-slate-300/70 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700'
                    : cell.isCurrentMonth
                      ? 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/80'
                      : 'text-slate-400 hover:bg-slate-200/40 dark:text-slate-600 dark:hover:bg-slate-800/50'
              }`}
            >
              <span>{cell.dayNumber}</span>
              {populated && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1 h-0.5 w-3 rounded-full ${
                    isSelected ? 'bg-white/80' : 'bg-blue-600 dark:bg-blue-400'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
