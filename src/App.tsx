import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Menu,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { BlockModal, type BlockFormPayload } from './components/BlockModal';
import { OverviewView } from './components/OverviewView';
import { Sidebar } from './components/Sidebar';
import { TaskModal, type TaskFormPayload } from './components/TaskModal';
import { TimeSchedule } from './components/TimeSchedule';
import {
  PRIORITIES,
  type AppView,
  type DayPlan,
  type PlannerStore,
  type Priority,
  type TaskFilter,
  type TaskItem,
  type TimeBlock,
} from './types/planner';
import {
  addDays,
  createId,
  formatLongDate,
  formatSavedTime,
  formatTotalHours,
  getRelativeDayLabel,
  getTodayKey,
} from './utils/dateUtils';
import {
  createEmptyDay,
  createSampleDay,
  exportStoreToJson,
  hasDayContent,
  loadStore,
  saveStore,
} from './utils/storage';

const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const PRIORITY_LABEL_CLASS: Record<Priority, string> = Object.fromEntries(
  PRIORITIES.map((p) => [p.value, p.colorClass])
) as Record<Priority, string>;

const PRIORITY_TEXT: Record<Priority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export default function App() {
  const [store, setStore] = useState<PlannerStore>(() => loadStore());
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [activeView, setActiveView] = useState<AppView>('daily');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Task filtering & quick add
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickTaskTitle, setQuickTaskTitle] = useState('');

  // Modals
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<TimeBlock | null>(null);
  const [blockInitialStart, setBlockInitialStart] = useState(9 * 60);

  // Save indicator & subtle transient toast
  const [lastSavedLabel, setLastSavedLabel] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const isFirstRenderRef = useRef(true);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (store.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [store.settings.theme]);

  // Persist to localStorage whenever store changes
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    const ok = saveStore(store);
    if (ok) {
      setLastSavedLabel(formatSavedTime(new Date()));
    }
  }, [store]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2400);
  };

  const currentDay: DayPlan = store.days[selectedDate] ?? createEmptyDay(selectedDate);
  const yesterdayKey = addDays(selectedDate, -1);
  const yesterdayPlan = store.days[yesterdayKey];
  const unfinishedFromYesterday = useMemo(() => {
    if (!yesterdayPlan || currentDay.dismissedCarryOver) return [];
    return yesterdayPlan.tasks.filter((t) => !t.completed);
  }, [yesterdayPlan, currentDay.dismissedCarryOver]);

  const updateDay = (dateKey: string, updater: (day: DayPlan) => DayPlan) => {
    setStore((prev) => {
      const existing = prev.days[dateKey] ?? createEmptyDay(dateKey);
      const updated = updater(existing);
      return {
        ...prev,
        days: {
          ...prev.days,
          [dateKey]: updated,
        },
      };
    });
  };

  // Top 3 priorities helpers (always render 3 editable slots)
  const prioritySlots = [0, 1, 2].map(
    (idx) =>
      currentDay.priorities[idx] ?? {
        id: `slot-${idx}`,
        text: '',
        completed: false,
      }
  );

  const handlePriorityTextChange = (idx: number, text: string) => {
    updateDay(selectedDate, (day) => {
      const next = [0, 1, 2].map(
        (i) => day.priorities[i] ?? { id: createId(), text: '', completed: false }
      );
      next[idx] = { ...next[idx], text };
      return { ...day, priorities: next };
    });
  };

  const handleTogglePriority = (idx: number) => {
    updateDay(selectedDate, (day) => {
      const existing = day.priorities[idx];
      if (!existing || !existing.text.trim()) return day;
      const next = [0, 1, 2].map(
        (i) => day.priorities[i] ?? { id: createId(), text: '', completed: false }
      );
      next[idx] = { ...next[idx], completed: !next[idx].completed };
      return { ...day, priorities: next };
    });
  };

  // Task handlers
  const handleQuickAddTask = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickTaskTitle.trim();
    if (!trimmed) return;
    const newTask: TaskItem = {
      id: createId(),
      title: trimmed,
      completed: false,
      priority: 'medium',
      category: 'Work',
      createdAt: new Date().toISOString(),
    };
    updateDay(selectedDate, (day) => ({
      ...day,
      tasks: [newTask, ...day.tasks],
    }));
    setQuickTaskTitle('');
  };

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleOpenEditTask = (task: TaskItem) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSaveTaskModal = (payload: TaskFormPayload) => {
    if (editingTask) {
      updateDay(selectedDate, (day) => ({
        ...day,
        tasks: day.tasks.map((t) =>
          t.id === editingTask.id
            ? {
                ...t,
                title: payload.title,
                priority: payload.priority,
                category: payload.category,
                notes: payload.notes || undefined,
              }
            : t
        ),
      }));
      showToast('Task updated');
      return;
    }

    const newTask: TaskItem = {
      id: createId(),
      title: payload.title,
      completed: false,
      priority: payload.priority,
      category: payload.category,
      notes: payload.notes || undefined,
      createdAt: new Date().toISOString(),
    };

    updateDay(selectedDate, (day) => {
      const nextBlocks = payload.addToSchedule
        ? [
            ...day.blocks,
            {
              id: createId(),
              title: payload.title,
              startMinutes: payload.startMinutes,
              durationMinutes: payload.durationMinutes,
              category: payload.category,
              completed: false,
            },
          ]
        : day.blocks;

      return {
        ...day,
        tasks: [newTask, ...day.tasks],
        blocks: nextBlocks,
      };
    });

    showToast(payload.addToSchedule ? 'Task added and scheduled' : 'Task added');
  };

  const handleToggleTask = (taskId: string) => {
    updateDay(selectedDate, (day) => ({
      ...day,
      tasks: day.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    updateDay(selectedDate, (day) => ({
      ...day,
      tasks: day.tasks.filter((t) => t.id !== taskId),
    }));
    showToast('Task removed');
  };

  const handleMoveTaskToTomorrow = (task: TaskItem) => {
    const tomorrowKey = addDays(selectedDate, 1);
    setStore((prev) => {
      const sourceDay = prev.days[selectedDate] ?? createEmptyDay(selectedDate);
      const targetDay = prev.days[tomorrowKey] ?? createEmptyDay(tomorrowKey);
      return {
        ...prev,
        days: {
          ...prev.days,
          [selectedDate]: {
            ...sourceDay,
            tasks: sourceDay.tasks.filter((t) => t.id !== task.id),
          },
          [tomorrowKey]: {
            ...targetDay,
            tasks: [
              { ...task, id: createId(), completed: false, createdAt: new Date().toISOString() },
              ...targetDay.tasks,
            ],
          },
        },
      };
    });
    showToast('Moved to tomorrow');
  };

  const handleCarryOverTasks = () => {
    if (unfinishedFromYesterday.length === 0) return;
    const copies: TaskItem[] = unfinishedFromYesterday.map((t) => ({
      ...t,
      id: createId(),
      completed: false,
      createdAt: new Date().toISOString(),
    }));
    updateDay(selectedDate, (day) => ({
      ...day,
      tasks: [...copies, ...day.tasks],
      dismissedCarryOver: true,
    }));
    showToast(
      `Carried over ${copies.length} ${copies.length === 1 ? 'task' : 'tasks'}`
    );
  };

  const handleDismissCarryOver = () => {
    updateDay(selectedDate, (day) => ({
      ...day,
      dismissedCarryOver: true,
    }));
  };

  // Time block handlers
  const handleAddBlockAtMinute = (startMinutes: number) => {
    setEditingBlock(null);
    setBlockInitialStart(startMinutes);
    setBlockModalOpen(true);
  };

  const handleEditBlock = (block: TimeBlock) => {
    setEditingBlock(block);
    setBlockInitialStart(block.startMinutes);
    setBlockModalOpen(true);
  };

  const handleSaveBlockModal = (payload: BlockFormPayload) => {
    if (editingBlock) {
      updateDay(selectedDate, (day) => ({
        ...day,
        blocks: day.blocks.map((b) =>
          b.id === editingBlock.id
            ? {
                ...b,
                title: payload.title,
                startMinutes: payload.startMinutes,
                durationMinutes: payload.durationMinutes,
                category: payload.category,
              }
            : b
        ),
      }));
      showToast('Schedule updated');
      return;
    }

    const newBlock: TimeBlock = {
      id: createId(),
      title: payload.title,
      startMinutes: payload.startMinutes,
      durationMinutes: payload.durationMinutes,
      category: payload.category,
      completed: false,
    };

    updateDay(selectedDate, (day) => ({
      ...day,
      blocks: [...day.blocks, newBlock],
    }));
    showToast('Time block added');
  };

  const handleToggleBlock = (blockId: string) => {
    updateDay(selectedDate, (day) => ({
      ...day,
      blocks: day.blocks.map((b) =>
        b.id === blockId ? { ...b, completed: !b.completed } : b
      ),
    }));
  };

  const handleDeleteBlock = (blockId: string) => {
    updateDay(selectedDate, (day) => ({
      ...day,
      blocks: day.blocks.filter((b) => b.id !== blockId),
    }));
    showToast('Time block removed');
  };

  // Settings & day utilities
  const handleToggleTheme = () => {
    setStore((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'light' ? 'dark' : 'light',
      },
    }));
  };

  const handleToggleTimeFormat = () => {
    setStore((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        timeFormat: prev.settings.timeFormat === '12h' ? '24h' : '12h',
      },
    }));
  };

  const handleExportJson = () => {
    exportStoreToJson(store);
    showToast('Backup exported');
  };

  const handleClearDay = () => {
    setStore((prev) => {
      const nextDays = { ...prev.days };
      delete nextDays[selectedDate];
      return { ...prev, days: nextDays };
    });
    showToast('Day cleared');
  };

  const handleLoadSampleDay = () => {
    setStore((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [selectedDate]: createSampleDay(selectedDate),
      },
    }));
    showToast('Sample schedule loaded');
  };

  // Computed metrics & filtered tasks
  const totalTasks = currentDay.tasks.length;
  const completedTasks = currentDay.tasks.filter((t) => t.completed).length;
  const filledPriorities = currentDay.priorities.filter((p) => p.text.trim().length > 0);
  const completedPriorities = filledPriorities.filter((p) => p.completed).length;
  const totalScheduledMinutes = currentDay.blocks.reduce(
    (sum, b) => sum + b.durationMinutes,
    0
  );
  const progressPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...currentDay.tasks]
      .filter((task) => {
        if (taskFilter === 'active' && task.completed) return false;
        if (taskFilter === 'completed' && !task.completed) return false;
        if (query) {
          const matchTitle = task.title.toLowerCase().includes(query);
          const matchCategory = task.category.toLowerCase().includes(query);
          const matchNotes = (task.notes ?? '').toLowerCase().includes(query);
          return matchTitle || matchCategory || matchNotes;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      });
  }, [currentDay.tasks, taskFilter, searchQuery]);

  const todayKey = getTodayKey();
  const pendingCountToday =
    store.days[todayKey]?.tasks.filter((t) => !t.completed).length ?? 0;
  const relativeLabel = getRelativeDayLabel(selectedDate);
  const dayHasAnything = hasDayContent(currentDay);

  return (
    <div className="flex min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeView={activeView}
        onChangeView={setActiveView}
        selectedDate={selectedDate}
        days={store.days}
        onSelectDate={(key) => setSelectedDate(key)}
        onGoToToday={() => setSelectedDate(getTodayKey())}
        theme={store.settings.theme}
        onToggleTheme={handleToggleTheme}
        onExportJson={handleExportJson}
        onClearDay={handleClearDay}
        currentDayHasContent={dayHasAnything}
        pendingCountToday={pendingCountToday}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar (breadcrumb + single primary action) */}
        <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-950/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden font-display font-semibold text-slate-900 whitespace-nowrap sm:inline lg:hidden dark:text-white">
                Dayline
              </span>
              <span className="hidden text-slate-300 sm:inline lg:hidden dark:text-slate-700">
                /
              </span>
              <span className="text-slate-500 whitespace-nowrap shrink-0 dark:text-slate-400">
                {activeView === 'daily' ? 'Daily Plan' : 'Week Overview'}
              </span>
              {activeView === 'daily' && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">/</span>
                  <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                    {formatLongDate(selectedDate)}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeView === 'overview') {
                setActiveView('daily');
              }
              handleOpenNewTask();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Task</span>
          </button>
        </header>

        {/* Main workspace viewport */}
        <main className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeView === 'overview' ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  Week Overview
                </h1>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Select any day to view or edit its plan
                </span>
              </div>
              <OverviewView
                days={store.days}
                selectedDate={selectedDate}
                timeFormat={store.settings.timeFormat}
                onSelectDate={(key) => {
                  setSelectedDate(key);
                  setActiveView('daily');
                }}
              />
            </div>
          ) : (
            <div className="space-y-7">
              {/* Date header & step navigation toolbar */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                      {relativeLabel ?? formatLongDate(selectedDate).split(',')[0]}
                    </h1>
                    {relativeLabel && (
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {formatLongDate(selectedDate)}
                      </span>
                    )}
                    {!relativeLabel && (
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {formatLongDate(selectedDate).split(',').slice(1).join(',').trim()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="no-print flex items-center gap-2">
                  {lastSavedLabel && (
                    <span className="mr-1 hidden text-xs text-slate-400 sm:inline dark:text-slate-500">
                      Saved {lastSavedLabel}
                    </span>
                  )}
                  <div className="flex items-center rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => setSelectedDate((d) => addDays(d, -1))}
                      aria-label="Previous day"
                      className="flex h-8 w-8 items-center justify-center rounded-l-md text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDate(getTodayKey())}
                      className="h-8 border-x border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDate((d) => addDays(d, 1))}
                      aria-label="Next day"
                      className="flex h-8 w-8 items-center justify-center rounded-r-md text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Clean summary strip */}
              <div className="border-y border-slate-200 py-4 dark:border-slate-800">
                <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800">
                  <div className="pr-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Tasks done</p>
                    <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                      {completedTasks} / {totalTasks}
                    </p>
                  </div>
                  <div className="px-4 sm:px-6">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Top priorities</p>
                    <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                      {completedPriorities} / {filledPriorities.length || 3}
                    </p>
                  </div>
                  <div className="pl-4 sm:pl-6">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Time blocked</p>
                    <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatTotalHours(totalScheduledMinutes)}
                    </p>
                  </div>
                </div>
                {totalTasks > 0 && (
                  <div className="mt-3.5 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-200 dark:bg-blue-500"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {progressPct}%
                    </span>
                  </div>
                )}
              </div>

              {/* Carry-over banner for yesterday's unfinished tasks */}
              {unfinishedFromYesterday.length > 0 && (
                <div className="no-print flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900/60 dark:bg-amber-950/30">
                  <p className="text-sm text-amber-950 dark:text-amber-200">
                    <span className="font-mono font-semibold tabular-nums">
                      {unfinishedFromYesterday.length}
                    </span>{' '}
                    unfinished {unfinishedFromYesterday.length === 1 ? 'task' : 'tasks'} from
                    yesterday.
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleCarryOverTasks}
                      className="rounded-md bg-amber-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-800 whitespace-nowrap"
                    >
                      Carry over
                    </button>
                    <button
                      type="button"
                      onClick={handleDismissCarryOver}
                      className="rounded-md px-2.5 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 whitespace-nowrap dark:text-amber-200 dark:hover:bg-amber-900/40"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {/* Primary 2-column daily planning workspace */}
              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                {/* Left column: Focus, Top 3 Priorities, Task List */}
                <div className="space-y-8 lg:col-span-7">
                  {/* Daily focus / intention */}
                  <section aria-labelledby="intention-heading">
                    <label
                      id="intention-heading"
                      htmlFor="daily-intention-input"
                      className="mb-2 block text-base font-semibold text-slate-900 dark:text-white"
                    >
                      Main focus for the day
                    </label>
                    <input
                      id="daily-intention-input"
                      type="text"
                      value={currentDay.intention}
                      onChange={(e) =>
                        updateDay(selectedDate, (day) => ({
                          ...day,
                          intention: e.target.value,
                        }))
                      }
                      placeholder="Write a calm one-sentence goal for today..."
                      className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                    />
                  </section>

                  {/* Top 3 Priorities */}
                  <section aria-labelledby="priorities-heading">
                    <div className="mb-2.5 flex items-baseline justify-between">
                      <h2
                        id="priorities-heading"
                        className="text-base font-semibold text-slate-900 dark:text-white"
                      >
                        Top 3 Priorities
                      </h2>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Must-do outcomes
                      </span>
                    </div>

                    <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                      {prioritySlots.map((item, idx) => {
                        const hasText = item.text.trim().length > 0;
                        return (
                          <div key={idx} className="flex items-center gap-3 py-2.5">
                            <span className="w-5 shrink-0 font-mono text-xs tabular-nums text-slate-400 select-none dark:text-slate-500">
                              0{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleTogglePriority(idx)}
                              disabled={!hasText}
                              aria-label={
                                item.completed
                                  ? `Mark priority ${idx + 1} incomplete`
                                  : `Mark priority ${idx + 1} complete`
                              }
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                                item.completed
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : hasText
                                    ? 'border-slate-300 bg-white hover:border-blue-500 dark:border-slate-600 dark:bg-slate-900'
                                    : 'cursor-default border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50'
                              }`}
                            >
                              {item.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                            </button>
                            <input
                              type="text"
                              value={item.text}
                              onChange={(e) => handlePriorityTextChange(idx, e.target.value)}
                              placeholder={`Priority ${idx + 1}...`}
                              className={`min-w-0 flex-1 bg-transparent py-1 text-sm placeholder:text-slate-400 focus:outline-none dark:placeholder:text-slate-500 ${
                                item.completed
                                  ? 'text-slate-400 line-through dark:text-slate-500'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Task List */}
                  <section aria-labelledby="tasks-heading">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2.5">
                        <h2
                          id="tasks-heading"
                          className="text-base font-semibold text-slate-900 dark:text-white"
                        >
                          Tasks
                        </h2>
                        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {totalTasks} total
                        </span>
                      </div>

                      <div className="no-print flex flex-wrap items-center gap-2">
                        {/* Segmented filter tabs */}
                        <div
                          role="tablist"
                          aria-label="Filter tasks"
                          className="flex items-center gap-0.5 rounded-md bg-slate-100 p-0.5 dark:bg-slate-900"
                        >
                          {(['all', 'active', 'completed'] as TaskFilter[]).map((tab) => {
                            const label =
                              tab === 'all'
                                ? 'All'
                                : tab === 'active'
                                  ? 'Active'
                                  : 'Done';
                            const active = taskFilter === tab;
                            return (
                              <button
                                key={tab}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setTaskFilter(tab)}
                                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                                  active
                                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Quick add task bar */}
                    <form onSubmit={handleQuickAddTask} className="no-print mb-3 flex gap-2">
                      <input
                        type="text"
                        value={quickTaskTitle}
                        onChange={(e) => setQuickTaskTitle(e.target.value)}
                        placeholder="Quick add a task..."
                        aria-label="Quick add a task"
                        className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                      <button
                        type="submit"
                        disabled={!quickTaskTitle.trim()}
                        className="shrink-0 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                      >
                        Add
                      </button>
                    </form>

                    {/* Live search input when there are tasks */}
                    {totalTasks > 0 && (
                      <div className="no-print relative mb-3">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search tasks by title, category, or note..."
                          aria-label="Search tasks"
                          className="w-full rounded-md border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500"
                        />
                      </div>
                    )}

                    {/* Task rows or empty state */}
                    {totalTasks === 0 ? (
                      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/50 px-6 py-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          No tasks planned for this day yet.
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Add your first task above, or load an example schedule to explore.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                          <button
                            type="button"
                            onClick={handleOpenNewTask}
                            className="rounded-md bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap"
                          >
                            Add first task
                          </button>
                          <button
                            type="button"
                            onClick={handleLoadSampleDay}
                            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            Load sample day
                          </button>
                        </div>
                      </div>
                    ) : filteredTasks.length === 0 ? (
                      <div className="rounded-lg border border-slate-200 px-5 py-6 text-center dark:border-slate-800">
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          No tasks match your current filter.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setTaskFilter('all');
                            setSearchQuery('');
                          }}
                          className="mt-2 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          Reset filters
                        </button>
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                        {filteredTasks.map((task) => (
                          <li
                            key={task.id}
                            className="group flex items-start gap-3 py-3 transition-colors hover:bg-slate-50/70 -mx-2 px-2 rounded-md dark:hover:bg-slate-900/40"
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleTask(task.id)}
                              aria-label={
                                task.completed
                                  ? `Mark "${task.title}" incomplete`
                                  : `Mark "${task.title}" complete`
                              }
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                                task.completed
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : 'border-slate-300 bg-white hover:border-blue-500 dark:border-slate-600 dark:bg-slate-900'
                              }`}
                            >
                              {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                            </button>

                            <div className="min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => handleOpenEditTask(task)}
                                className={`block w-full text-left text-sm font-medium ${
                                  task.completed
                                    ? 'text-slate-400 line-through dark:text-slate-500'
                                    : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {task.title}
                              </button>

                              {/* Zero-pill unboxed inline metadata */}
                              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                <span
                                  className={`font-medium ${
                                    task.completed
                                      ? 'text-slate-400 dark:text-slate-500'
                                      : PRIORITY_LABEL_CLASS[task.priority]
                                  }`}
                                >
                                  {PRIORITY_TEXT[task.priority]}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{task.category}</span>
                                {task.notes && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="truncate max-w-[260px] text-slate-400 dark:text-slate-500">
                                      {task.notes}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="no-print flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                              {!task.completed && (
                                <button
                                  type="button"
                                  onClick={() => handleMoveTaskToTomorrow(task)}
                                  title="Move to tomorrow"
                                  aria-label={`Move "${task.title}" to tomorrow`}
                                  className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                >
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenEditTask(task)}
                                title="Edit task"
                                aria-label={`Edit "${task.title}"`}
                                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTask(task.id)}
                                title="Delete task"
                                aria-label={`Delete "${task.title}"`}
                                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>

                {/* Right column: Hourly Schedule, Notes & Reflection */}
                <div className="space-y-8 lg:col-span-5">
                  <TimeSchedule
                    selectedDate={selectedDate}
                    blocks={currentDay.blocks}
                    timeFormat={store.settings.timeFormat}
                    onToggleTimeFormat={handleToggleTimeFormat}
                    onAddAtMinute={handleAddBlockAtMinute}
                    onEditBlock={handleEditBlock}
                    onToggleComplete={handleToggleBlock}
                  />

                  <section aria-labelledby="notes-heading" className="space-y-5">
                    <div>
                      <label
                        id="notes-heading"
                        htmlFor="daily-notes-textarea"
                        className="mb-2 block text-base font-semibold text-slate-900 dark:text-white"
                      >
                        Notes
                      </label>
                      <textarea
                        id="daily-notes-textarea"
                        rows={4}
                        value={currentDay.notes}
                        onChange={(e) =>
                          updateDay(selectedDate, (day) => ({
                            ...day,
                            notes: e.target.value,
                          }))
                        }
                        placeholder="Jot down reminders, quick thoughts, or meeting notes..."
                        className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="daily-reflection-textarea"
                        className="mb-2 block text-sm font-semibold text-slate-900 dark:text-white"
                      >
                        End-of-day reflection
                      </label>
                      <textarea
                        id="daily-reflection-textarea"
                        rows={3}
                        value={currentDay.reflection}
                        onChange={(e) =>
                          updateDay(selectedDate, (day) => ({
                            ...day,
                            reflection: e.target.value,
                          }))
                        }
                        placeholder="What went well today? Anything to adjust for tomorrow?"
                        className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                    </div>
                  </section>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        timeFormat={store.settings.timeFormat}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTaskModal}
        onDelete={editingTask ? () => handleDeleteTask(editingTask.id) : undefined}
      />

      <BlockModal
        isOpen={blockModalOpen}
        editingBlock={editingBlock}
        initialStartMinutes={blockInitialStart}
        timeFormat={store.settings.timeFormat}
        onClose={() => setBlockModalOpen(false)}
        onSave={handleSaveBlockModal}
        onDelete={editingBlock ? () => handleDeleteBlock(editingBlock.id) : undefined}
      />

      {/* Quiet toast confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
