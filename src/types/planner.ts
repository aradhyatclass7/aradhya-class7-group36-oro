export type Priority = 'high' | 'medium' | 'low';
export type Category = 'Work' | 'Personal' | 'Health' | 'Errands';
export type TimeFormat = '12h' | '24h';
export type AppView = 'daily' | 'overview';
export type TaskFilter = 'all' | 'active' | 'completed';

export interface PriorityItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  notes?: string;
  createdAt: string;
}

export interface TimeBlock {
  id: string;
  title: string;
  startMinutes: number; // Minutes from midnight (e.g. 540 = 09:00)
  durationMinutes: number; // e.g. 30, 45, 60, 90, 120
  category: Category;
  completed: boolean;
}

export interface DayPlan {
  date: string; // YYYY-MM-DD in local timezone
  intention: string;
  priorities: PriorityItem[]; // Up to 3 top priorities
  tasks: TaskItem[];
  blocks: TimeBlock[];
  notes: string;
  reflection: string;
  dismissedCarryOver?: boolean;
}

export interface PlannerSettings {
  theme: 'light' | 'dark';
  timeFormat: TimeFormat;
}

export interface PlannerStore {
  days: Record<string, DayPlan>;
  settings: PlannerSettings;
}

export const CATEGORIES: Category[] = ['Work', 'Personal', 'Health', 'Errands'];

export const PRIORITIES: { value: Priority; label: string; colorClass: string }[] = [
  { value: 'high', label: 'High', colorClass: 'text-red-600 dark:text-red-400' },
  { value: 'medium', label: 'Medium', colorClass: 'text-amber-700 dark:text-amber-400' },
  { value: 'low', label: 'Low', colorClass: 'text-slate-500 dark:text-slate-400' },
];

export const CATEGORY_ACCENTS: Record<
  Category,
  { surface: string; border: string; text: string; mutedText: string }
> = {
  Work: {
    surface: 'bg-blue-50 dark:bg-blue-950/60',
    border: 'border-blue-200 dark:border-blue-800/80',
    text: 'text-blue-950 dark:text-blue-100',
    mutedText: 'text-blue-700 dark:text-blue-300',
  },
  Personal: {
    surface: 'bg-slate-100 dark:bg-slate-800/80',
    border: 'border-slate-300 dark:border-slate-700',
    text: 'text-slate-900 dark:text-slate-100',
    mutedText: 'text-slate-600 dark:text-slate-300',
  },
  Health: {
    surface: 'bg-emerald-50 dark:bg-emerald-950/50',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    text: 'text-emerald-950 dark:text-emerald-100',
    mutedText: 'text-emerald-700 dark:text-emerald-300',
  },
  Errands: {
    surface: 'bg-amber-50 dark:bg-amber-950/50',
    border: 'border-amber-200 dark:border-amber-800/70',
    text: 'text-amber-950 dark:text-amber-100',
    mutedText: 'text-amber-800 dark:text-amber-300',
  },
};

export const SCHEDULE_START_HOUR = 6; // 6:00 AM
export const SCHEDULE_END_HOUR = 22; // 10:00 PM
export const HOUR_HEIGHT_PX = 56;
