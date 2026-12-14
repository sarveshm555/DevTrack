export const PRIORITIES = ['low', 'medium', 'high'];

export const KANBAN_COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

export const STATUSES = KANBAN_COLUMNS.map((c) => c.key);

export const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};
