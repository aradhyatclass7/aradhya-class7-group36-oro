import type { DayPlan, PlannerStore } from '../types/planner';
import { createId } from './dateUtils';

const STORAGE_KEY = 'dayline_planner_v1';

export function createEmptyDay(date: string): DayPlan {
  return {
    date,
    intention: '',
    priorities: [],
    tasks: [],
    blocks: [],
    notes: '',
    reflection: '',
  };
}

export function hasDayContent(day?: DayPlan): boolean {
  if (!day) return false;
  return (
    day.intention.trim().length > 0 ||
    day.priorities.some((p) => p.text.trim().length > 0) ||
    day.tasks.length > 0 ||
    day.blocks.length > 0 ||
    day.notes.trim().length > 0 ||
    day.reflection.trim().length > 0
  );
}

export function getDefaultStore(): PlannerStore {
  return {
    days: {},
    settings: {
      theme: 'light',
      timeFormat: '12h',
    },
  };
}

export function loadStore(): PlannerStore {
  if (typeof window === 'undefined') return getDefaultStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultStore();
    const parsed = JSON.parse(raw) as Partial<PlannerStore>;
    return {
      days: parsed.days && typeof parsed.days === 'object' ? parsed.days : {},
      settings: {
        theme: parsed.settings?.theme === 'dark' ? 'dark' : 'light',
        timeFormat: parsed.settings?.timeFormat === '24h' ? '24h' : '12h',
      },
    };
  } catch {
    return getDefaultStore();
  }
}

export function saveStore(store: PlannerStore): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function createSampleDay(date: string): DayPlan {
  const now = new Date().toISOString();
  return {
    date,
    intention: 'Finish the project outline calmly and keep the afternoon clear for errands.',
    priorities: [
      { id: createId(), text: 'Finalize Q1 outline and share notes', completed: false },
      { id: createId(), text: '30-minute walk before lunch', completed: true },
      { id: createId(), text: 'Confirm dentist appointment for next week', completed: false },
    ],
    tasks: [
      {
        id: createId(),
        title: 'Reply to morning emails',
        completed: true,
        priority: 'medium',
        category: 'Work',
        notes: 'Keep responses short and clear.',
        createdAt: now,
      },
      {
        id: createId(),
        title: 'Draft budget summary',
        completed: false,
        priority: 'high',
        category: 'Work',
        createdAt: now,
      },
      {
        id: createId(),
        title: 'Pick up groceries for dinner',
        completed: false,
        priority: 'medium',
        category: 'Errands',
        notes: 'Greens, pasta, olive oil, lemons.',
        createdAt: now,
      },
      {
        id: createId(),
        title: 'Water plants and tidy desk',
        completed: false,
        priority: 'low',
        category: 'Personal',
        createdAt: now,
      },
      {
        id: createId(),
        title: 'Stretch and drink 2L water',
        completed: false,
        priority: 'low',
        category: 'Health',
        createdAt: now,
      },
    ],
    blocks: [
      {
        id: createId(),
        title: 'Morning planning & email',
        startMinutes: 9 * 60,
        durationMinutes: 45,
        category: 'Work',
        completed: true,
      },
      {
        id: createId(),
        title: 'Deep work: Project outline',
        startMinutes: 10 * 60,
        durationMinutes: 90,
        category: 'Work',
        completed: false,
      },
      {
        id: createId(),
        title: 'Walk & lunch break',
        startMinutes: 12 * 60 + 30,
        durationMinutes: 60,
        category: 'Health',
        completed: false,
      },
      {
        id: createId(),
        title: 'Grocery run & errands',
        startMinutes: 16 * 60,
        durationMinutes: 45,
        category: 'Errands',
        completed: false,
      },
      {
        id: createId(),
        title: 'Evening reading',
        startMinutes: 20 * 60,
        durationMinutes: 60,
        category: 'Personal',
        completed: false,
      },
    ],
    notes: 'Remember to bring the reusable tote bag when heading out later.\nCheck if library book renewal is due this Friday.',
    reflection: '',
  };
}

export function exportStoreToJson(store: PlannerStore): void {
  const blob = new Blob([JSON.stringify(store, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `dayline-planner-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
