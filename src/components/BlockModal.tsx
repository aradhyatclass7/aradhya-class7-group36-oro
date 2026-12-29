import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORIES,
  SCHEDULE_END_HOUR,
  SCHEDULE_START_HOUR,
  type Category,
  type TimeBlock,
  type TimeFormat,
} from '../types/planner';
import { formatDuration, formatMinutes } from '../utils/dateUtils';

export interface BlockFormPayload {
  title: string;
  startMinutes: number;
  durationMinutes: number;
  category: Category;
}

interface BlockModalProps {
  isOpen: boolean;
  editingBlock: TimeBlock | null;
  initialStartMinutes: number;
  timeFormat: TimeFormat;
  onClose: () => void;
  onSave: (payload: BlockFormPayload) => void;
  onDelete?: () => void;
}

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120, 150, 180, 240];

function buildStartOptions(): number[] {
  const options: number[] = [];
  for (let h = SCHEDULE_START_HOUR; h < SCHEDULE_END_HOUR; h++) {
    options.push(h * 60);
    options.push(h * 60 + 30);
  }
  return options;
}

const START_OPTIONS = buildStartOptions();

export function BlockModal({
  isOpen,
  editingBlock,
  initialStartMinutes,
  timeFormat,
  onClose,
  onSave,
  onDelete,
}: BlockModalProps) {
  const [title, setTitle] = useState('');
  const [startMinutes, setStartMinutes] = useState(initialStartMinutes);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [category, setCategory] = useState<Category>('Work');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingBlock) {
      setTitle(editingBlock.title);
      setStartMinutes(editingBlock.startMinutes);
      setDurationMinutes(editingBlock.durationMinutes);
      setCategory(editingBlock.category);
    } else {
      setTitle('');
      setStartMinutes(initialStartMinutes);
      setDurationMinutes(60);
      setCategory('Work');
    }
    setError('');
  }, [isOpen, editingBlock, initialStartMinutes]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a title for this time block.');
      return;
    }
    onSave({
      title: trimmed,
      startMinutes,
      durationMinutes,
      category,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="block-modal-title"
    >
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2
            id="block-modal-title"
            className="text-base font-semibold text-slate-900 dark:text-white"
          >
            {editingBlock ? 'Edit Time Block' : 'Add Time Block'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label
              htmlFor="block-title-input"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Event or focus block
            </label>
            <input
              id="block-title-input"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Deep work, Lunch walk, Meeting"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            {error && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="block-start-select"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Start time
              </label>
              <select
                id="block-start-select"
                value={startMinutes}
                onChange={(e) => setStartMinutes(Number(e.target.value))}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {START_OPTIONS.map((mins) => (
                  <option key={mins} value={mins}>
                    {formatMinutes(mins, timeFormat)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="block-duration-select"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Duration
              </label>
              <select
                id="block-duration-select"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {DURATION_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {formatDuration(d)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="block-category-select"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Category
            </label>
            <select
              id="block-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between pt-2">
            {editingBlock && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete();
                  onClose();
                }}
                className="rounded-md px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                Delete
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                {editingBlock ? 'Save changes' : 'Add block'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
