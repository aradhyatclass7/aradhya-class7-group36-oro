import { ArrowRight, Check } from 'lucide-react';
import type { DayPlan, TimeFormat } from '../types/planner';
import {
  formatMinutes,
  formatShortDate,
  formatTotalHours,
  getRelativeDayLabel,
  getTodayKey,
  getUpcomingDateKeys,
} from '../utils/dateUtils';
import { hasDayContent } from '../utils/storage';

interface OverviewViewProps {
  days: Record<string, DayPlan>;
  selectedDate: string;
  timeFormat: TimeFormat;
  onSelectDate: (dateKey: string) => void;
}

export function OverviewView({
  days,
  selectedDate,
  timeFormat,
  onSelectDate,
}: OverviewViewProps) {
  const today = getTodayKey();
  const upcomingKeys = getUpcomingDateKeys(today, 7);

  // Include any additional saved dates outside the next 7 days
  const extraKeys = Object.keys(days)
    .filter((k) => !upcomingKeys.includes(k) && hasDayContent(days[k]))
    .sort();

  const totalPendingUpcoming = upcomingKeys.reduce((acc, key) => {
    const day = days[key];
    if (!day) return acc;
    return acc + day.tasks.filter((t) => !t.completed).length;
  }, 0);

  const totalCompletedUpcoming = upcomingKeys.reduce((acc, key) => {
    const day = days[key];
    if (!day) return acc;
    return acc + day.tasks.filter((t) => t.completed).length;
  }, 0);

  const totalMinutesUpcoming = upcomingKeys.reduce((acc, key) => {
    const day = days[key];
    if (!day) return acc;
    return acc + day.blocks.reduce((sum, b) => sum + b.durationMinutes, 0);
  }, 0);

  return (
    <div className="space-y-8">
      {/* Week summary row */}
      <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 pb-6 dark:divide-slate-800 dark:border-slate-800">
        <div className="pr-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Open tasks (7 days)
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {totalPendingUpcoming}
          </p>
        </div>
        <div className="px-4 sm:px-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Completed (7 days)
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {totalCompletedUpcoming}
          </p>
        </div>
        <div className="pl-4 sm:pl-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Scheduled hours
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatTotalHours(totalMinutesUpcoming)}
          </p>
        </div>
      </div>

      {/* Next 7 days list */}
      <section aria-labelledby="upcoming-days-heading">
        <h2
          id="upcoming-days-heading"
          className="mb-4 text-base font-semibold text-slate-900 dark:text-white"
        >
          Next 7 Days
        </h2>

        <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {upcomingKeys.map((dateKey) => {
            const plan = days[dateKey];
            const rel = getRelativeDayLabel(dateKey);
            const isSelected = dateKey === selectedDate;
            const taskCount = plan?.tasks.length ?? 0;
            const doneCount = plan?.tasks.filter((t) => t.completed).length ?? 0;
            const blockCount = plan?.blocks.length ?? 0;
            const totalMins =
              plan?.blocks.reduce((sum, b) => sum + b.durationMinutes, 0) ?? 0;
            const firstPriority = plan?.priorities.find((p) => p.text.trim().length > 0);
            const sortedBlocks = [...(plan?.blocks ?? [])].sort(
              (a, b) => a.startMinutes - b.startMinutes
            );

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => onSelectDate(dateKey)}
                className={`group flex w-full flex-col gap-2 py-4 text-left transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-6 hover:bg-slate-50/80 dark:hover:bg-slate-900/50 px-2 -mx-2 rounded-md ${
                  isSelected ? 'bg-slate-50 dark:bg-slate-900/60' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      {formatShortDate(dateKey)}
                    </span>
                    {rel && (
                      <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                        {rel}
                      </span>
                    )}
                  </div>

                  {firstPriority ? (
                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-slate-600 dark:text-slate-300">
                      {firstPriority.completed && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      <span className={firstPriority.completed ? 'line-through opacity-70' : ''}>
                        {firstPriority.text}
                      </span>
                    </p>
                  ) : plan?.intention ? (
                    <p className="mt-1 truncate text-sm text-slate-600 dark:text-slate-300">
                      {plan.intention}
                    </p>
                  ) : taskCount > 0 ? (
                    <p className="mt-1 truncate text-sm text-slate-600 dark:text-slate-300">
                      {plan.tasks[0].title}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
                      Nothing planned yet
                    </p>
                  )}

                  {sortedBlocks.length > 0 && (
                    <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      First block: {formatMinutes(sortedBlocks[0].startMinutes, timeFormat)} ·{' '}
                      {sortedBlocks[0].title}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums whitespace-nowrap">
                    {doneCount}/{taskCount} tasks
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums whitespace-nowrap">
                    {blockCount > 0 ? formatTotalHours(totalMins) : '0h'}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-900 dark:group-hover:text-white" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Other saved days */}
      {extraKeys.length > 0 && (
        <section aria-labelledby="other-days-heading">
          <h2
            id="other-days-heading"
            className="mb-3 text-base font-semibold text-slate-900 dark:text-white"
          >
            Other Saved Days
          </h2>
          <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {extraKeys.map((dateKey) => {
              const plan = days[dateKey];
              const taskCount = plan?.tasks.length ?? 0;
              const doneCount = plan?.tasks.filter((t) => t.completed).length ?? 0;
              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => onSelectDate(dateKey)}
                  className="group flex w-full items-center justify-between gap-4 rounded-md px-2 py-3 -mx-2 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-900/50"
                >
                  <div>
                    <span className="font-display text-sm font-medium text-slate-900 dark:text-white">
                      {formatShortDate(dateKey)}
                    </span>
                    <span className="ml-2 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                      {dateKey}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      {doneCount}/{taskCount} tasks
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-900 dark:group-hover:text-white" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
