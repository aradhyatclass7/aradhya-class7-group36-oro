import { useEffect, useMemo, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import {
  CATEGORY_ACCENTS,
  HOUR_HEIGHT_PX,
  SCHEDULE_END_HOUR,
  SCHEDULE_START_HOUR,
  type TimeBlock,
  type TimeFormat,
} from '../types/planner';
import {
  formatDuration,
  formatHourLabel,
  formatMinutes,
  getTodayKey,
} from '../utils/dateUtils';

interface TimeScheduleProps {
  selectedDate: string;
  blocks: TimeBlock[];
  timeFormat: TimeFormat;
  onToggleTimeFormat: () => void;
  onAddAtMinute: (startMinutes: number) => void;
  onEditBlock: (block: TimeBlock) => void;
  onToggleComplete: (blockId: string) => void;
}

interface PositionedBlock {
  block: TimeBlock;
  column: number;
  columnCount: number;
  topPx: number;
  heightPx: number;
}

function layoutBlocks(blocks: TimeBlock[]): PositionedBlock[] {
  const startBase = SCHEDULE_START_HOUR * 60;
  const maxEnd = SCHEDULE_END_HOUR * 60;

  const sorted = [...blocks].sort((a, b) => {
    if (a.startMinutes !== b.startMinutes) return a.startMinutes - b.startMinutes;
    return b.durationMinutes - a.durationMinutes;
  });

  // Group overlapping blocks into clusters
  const clusters: TimeBlock[][] = [];
  let currentCluster: TimeBlock[] = [];
  let clusterEnd = -1;

  for (const block of sorted) {
    const end = block.startMinutes + block.durationMinutes;
    if (currentCluster.length === 0 || block.startMinutes < clusterEnd) {
      currentCluster.push(block);
      clusterEnd = Math.max(clusterEnd, end);
    } else {
      clusters.push(currentCluster);
      currentCluster = [block];
      clusterEnd = end;
    }
  }
  if (currentCluster.length > 0) clusters.push(currentCluster);

  const positioned: PositionedBlock[] = [];

  for (const cluster of clusters) {
    const colEnds: number[] = [];
    const placed: { block: TimeBlock; column: number }[] = [];

    for (const block of cluster) {
      const end = block.startMinutes + block.durationMinutes;
      let colIndex = colEnds.findIndex((colEnd) => colEnd <= block.startMinutes);
      if (colIndex === -1) {
        colIndex = colEnds.length;
        colEnds.push(end);
      } else {
        colEnds[colIndex] = end;
      }
      placed.push({ block, column: colIndex });
    }

    const columnCount = Math.max(1, colEnds.length);

    for (const item of placed) {
      const clampedStart = Math.max(startBase, item.block.startMinutes);
      const clampedEnd = Math.min(
        maxEnd,
        Math.max(clampedStart + 30, item.block.startMinutes + item.block.durationMinutes)
      );
      const topPx = ((clampedStart - startBase) / 60) * HOUR_HEIGHT_PX;
      const heightPx = Math.max(30, ((clampedEnd - clampedStart) / 60) * HOUR_HEIGHT_PX - 2);

      positioned.push({
        block: item.block,
        column: item.column,
        columnCount,
        topPx,
        heightPx,
      });
    }
  }

  return positioned;
}

const HOURS = Array.from(
  { length: SCHEDULE_END_HOUR - SCHEDULE_START_HOUR },
  (_, idx) => SCHEDULE_START_HOUR + idx
);

export function TimeSchedule({
  selectedDate,
  blocks,
  timeFormat,
  onToggleTimeFormat,
  onAddAtMinute,
  onEditBlock,
  onToggleComplete,
}: TimeScheduleProps) {
  const [nowMinutes, setNowMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const isToday = selectedDate === getTodayKey();
  const startBase = SCHEDULE_START_HOUR * 60;
  const endBase = SCHEDULE_END_HOUR * 60;
  const showNowLine = isToday && nowMinutes >= startBase && nowMinutes <= endBase;
  const nowTopPx = ((nowMinutes - startBase) / 60) * HOUR_HEIGHT_PX;

  const positioned = useMemo(() => layoutBlocks(blocks), [blocks]);
  const totalHeight = HOURS.length * HOUR_HEIGHT_PX;

  return (
    <section aria-labelledby="schedule-heading">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2
            id="schedule-heading"
            className="text-base font-semibold text-slate-900 dark:text-white"
          >
            Schedule
          </h2>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {blocks.length} {blocks.length === 1 ? 'block' : 'blocks'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTimeFormat}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {timeFormat === '12h' ? '12h' : '24h'}
          </button>
          <button
            type="button"
            onClick={() => onAddAtMinute(9 * 60)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Block</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="relative" style={{ height: `${totalHeight}px` }}>
          {/* Hour grid lines & clickable empty slots */}
          {HOURS.map((hour, index) => (
            <button
              key={hour}
              type="button"
              onClick={() => onAddAtMinute(hour * 60)}
              aria-label={`Add time block at ${formatHourLabel(hour, timeFormat)}`}
              className="group absolute left-0 right-0 flex items-start border-b border-slate-100 text-left transition-colors last:border-b-0 hover:bg-slate-50/90 dark:border-slate-800/80 dark:hover:bg-slate-900/60"
              style={{
                top: `${index * HOUR_HEIGHT_PX}px`,
                height: `${HOUR_HEIGHT_PX}px`,
              }}
            >
              <span className="w-[62px] shrink-0 pr-3 pt-1.5 text-right font-mono text-[11px] tabular-nums text-slate-400 select-none dark:text-slate-500">
                {formatHourLabel(hour, timeFormat)}
              </span>
              <span className="flex h-full flex-1 items-start border-l border-slate-100 px-3 pt-1.5 dark:border-slate-800/80">
                <span className="text-[11px] text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 dark:text-slate-500">
                  + Add block
                </span>
              </span>
            </button>
          ))}

          {/* Current time indicator line */}
          {showNowLine && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[58px] right-0 z-20 flex items-center"
              style={{ top: `${nowTopPx}px`, transform: 'translateY(-50%)' }}
            >
              <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
              <span className="h-[1.5px] flex-1 bg-blue-600 dark:bg-blue-400" />
            </div>
          )}

          {/* Scheduled time blocks */}
          <div className="pointer-events-none absolute bottom-0 left-[66px] right-2 top-0 z-10">
            {positioned.map(({ block, column, columnCount, topPx, heightPx }) => {
              const accent = CATEGORY_ACCENTS[block.category];
              const widthPct = 100 / columnCount;
              const leftPct = column * widthPct;
              const compact = heightPx < 46;

              return (
                <div
                  key={block.id}
                  style={{
                    top: `${topPx + 1}px`,
                    height: `${heightPx}px`,
                    left: `calc(${leftPct}% + 2px)`,
                    width: `calc(${widthPct}% - 4px)`,
                  }}
                  className={`pointer-events-auto absolute flex flex-col justify-start overflow-hidden rounded-md border px-2.5 py-1.5 text-left transition-colors ${accent.surface} ${accent.border} ${
                    block.completed ? 'opacity-65' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleComplete(block.id);
                      }}
                      aria-label={
                        block.completed
                          ? `Mark "${block.title}" incomplete`
                          : `Mark "${block.title}" complete`
                      }
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        block.completed
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-400 bg-white/80 hover:border-slate-600 dark:border-slate-500 dark:bg-slate-900/70'
                      }`}
                    >
                      {block.completed && <Check className="h-3 w-3 stroke-[2.5]" />}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditBlock(block);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`truncate text-xs font-semibold ${accent.text} ${
                            block.completed ? 'line-through' : ''
                          }`}
                        >
                          {block.title}
                        </span>
                        {compact && (
                          <span
                            className={`shrink-0 font-mono text-[11px] tabular-nums ${accent.mutedText}`}
                          >
                            {formatMinutes(block.startMinutes, timeFormat)}
                          </span>
                        )}
                      </div>
                      {!compact && (
                        <div
                          className={`mt-0.5 flex items-center gap-1.5 text-[11px] ${accent.mutedText}`}
                        >
                          <span className="font-mono tabular-nums">
                            {formatMinutes(block.startMinutes, timeFormat)} –{' '}
                            {formatMinutes(block.startMinutes + block.durationMinutes, timeFormat)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDuration(block.durationMinutes)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{block.category}</span>
                        </div>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {blocks.length === 0 && (
        <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
          Click any hour above to block focused time for meetings, work, or breaks.
        </p>
      )}
    </section>
  );
}
