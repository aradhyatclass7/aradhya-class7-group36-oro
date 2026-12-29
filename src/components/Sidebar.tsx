import { useState } from 'react';
import {
  Calendar,
  Download,
  ListChecks,
  Moon,
  Printer,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import type { AppView, DayPlan } from '../types/planner';
import { MiniCalendar } from './MiniCalendar';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  selectedDate: string;
  days: Record<string, DayPlan>;
  onSelectDate: (dateKey: string) => void;
  onGoToToday: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onExportJson: () => void;
  onClearDay: () => void;
  currentDayHasContent: boolean;
  pendingCountToday: number;
}

export function Sidebar({
  isOpen,
  onClose,
  activeView,
  onChangeView,
  selectedDate,
  days,
  onSelectDate,
  onGoToToday,
  theme,
  onToggleTheme,
  onExportJson,
  onClearDay,
  currentDayHasContent,
  pendingCountToday,
}: SidebarProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSelectDate = (dateKey: string) => {
    onSelectDate(dateKey);
    onChangeView('daily');
    onClose();
  };

  const handleClearConfirm = () => {
    onClearDay();
    setConfirmClear(false);
  };

  const content = (
    <div className="flex h-full flex-col bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      {/* Brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            onGoToToday();
            onChangeView('daily');
            onClose();
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
        >
          Dayline
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary views */}
      <div className="border-b border-slate-200 px-3 py-4 dark:border-slate-800">
        <nav aria-label="Planner views" className="space-y-1">
          <button
            type="button"
            onClick={() => {
              onChangeView('daily');
              onClose();
            }}
            className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              activeView === 'daily'
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200 dark:bg-slate-800 dark:text-white dark:ring-slate-700'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <ListChecks className="h-4 w-4 shrink-0" />
              <span>Daily Plan</span>
            </span>
            {pendingCountToday > 0 && (
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {pendingCountToday}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onChangeView('overview');
              onClose();
            }}
            className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              activeView === 'overview'
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200 dark:bg-slate-800 dark:text-white dark:ring-slate-700'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
            }`}
          >
            <Calendar className="h-4 w-4 shrink-0" />
            <span>Week Overview</span>
          </button>
        </nav>
      </div>

      {/* Mini calendar */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <MiniCalendar
          selectedDate={selectedDate}
          days={days}
          onSelectDate={handleSelectDate}
        />

        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>Marked days have entries</span>
          <button
            type="button"
            onClick={() => {
              onGoToToday();
              onChangeView('daily');
              onClose();
            }}
            className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Jump to Today
          </button>
        </div>
      </div>

      {/* Utility actions */}
      <div className="shrink-0 border-t border-slate-200 px-3 py-3 space-y-1 dark:border-slate-800">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900 whitespace-nowrap dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
        >
          {theme === 'light' ? (
            <>
              <Moon className="h-4 w-4 shrink-0" />
              <span>Dark mode</span>
            </>
          ) : (
            <>
              <Sun className="h-4 w-4 shrink-0" />
              <span>Light mode</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900 whitespace-nowrap dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
        >
          <Printer className="h-4 w-4 shrink-0" />
          <span>Print plan</span>
        </button>

        <button
          type="button"
          onClick={onExportJson}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900 whitespace-nowrap dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>Export backup</span>
        </button>

        {currentDayHasContent && (
          confirmClear ? (
            <div className="mt-1 rounded-md border border-red-200 bg-red-50 p-2.5 dark:border-red-900/60 dark:bg-red-950/40">
              <p className="mb-2 text-xs text-red-800 dark:text-red-200">
                Clear all items for this day?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearConfirm}
                  className="flex-1 rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                >
                  Clear day
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 whitespace-nowrap dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>Clear this day</span>
            </button>
          )
        )}

        <p className="px-3 pt-2 text-[11px] text-slate-400 dark:text-slate-500">
          Saved locally in your browser.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="no-print hidden lg:flex lg:w-[264px] lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 dark:lg:border-slate-800">
        {content}
      </aside>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40"
          />
          <aside className="relative z-10 flex w-[280px] max-w-[85vw] flex-col border-r border-slate-200 shadow-xl dark:border-slate-800">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
