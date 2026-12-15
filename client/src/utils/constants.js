export const PRIORITIES = ['low', 'medium', 'high'];

export const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const KANBAN_COLUMNS = [
  { key: 'todo', label: 'To Do', accent: 'border-t-slate-400', badge: 'bg-slate-200 text-slate-700' },
  { key: 'in_progress', label: 'In Progress', accent: 'border-t-indigo-500', badge: 'bg-indigo-100 text-indigo-700' },
  { key: 'completed', label: 'Completed', accent: 'border-t-emerald-500', badge: 'bg-emerald-100 text-emerald-700' },
];

export const STATUSES = KANBAN_COLUMNS.map((c) => c.key);

export const STATUS_LABELS = {
  todo: 'To Do',
  in_progress: 'In Progress',
  completed: 'Completed',
};

export const PROJECT_STATUSES = ['active', 'on_hold', 'completed'];

export const PROJECT_STATUS_LABELS = {
  active: 'Active',
  on_hold: 'On Hold',
  completed: 'Completed',
};

export const PROJECT_STATUS_STYLES = {
  active: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200',
  on_hold: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
};

export const TASK_SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'deadline:asc', label: 'Due date (earliest)' },
  { value: 'priority:desc', label: 'Priority (high → low)' },
  { value: 'priority:asc', label: 'Priority (low → high)' },
  { value: 'title:asc', label: 'Title (A → Z)' },
];
