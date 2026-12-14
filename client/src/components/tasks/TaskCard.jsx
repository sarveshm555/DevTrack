import { KANBAN_COLUMNS, PRIORITY_LABELS } from '../../utils/constants.js';

const priorityStyles = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
};

export default function TaskCard({ task, onMove, onStatusChange, onDelete }) {
  const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '');
  const idx = KANBAN_COLUMNS.findIndex((c) => c.key === task.status);
  const canLeft = idx > 0;
  const canRight = idx < KANBAN_COLUMNS.length - 1;

  const move = (dir) => {
    const next = KANBAN_COLUMNS[idx + dir];
    if (!next) return;
    if (onStatusChange) onStatusChange(task, next.key);
    else if (onMove) onMove(task, next.key);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium text-gray-900">{task.title}</h4>
        <span className={`text-xs px-2 py-0.5 rounded-full ${priorityStyles[task.priority] || 'bg-gray-100 text-gray-800'}`}>
          {PRIORITY_LABELS[task.priority] || task.priority}
        </span>
      </div>
      {task.description && <p className="text-xs text-gray-600 line-clamp-2">{task.description}</p>}
      {task.deadline && <p className="text-xs text-gray-500">Due {fmt(task.deadline)}</p>}
      <div className="flex items-center justify-between pt-1">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={!canLeft}
            className="text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-40"
            aria-label="Move left"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={!canRight}
            className="text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-40"
            aria-label="Move right"
          >
            →
          </button>
        </div>
        {onDelete && (
          <button type="button" onClick={() => onDelete(task)} className="text-xs text-red-600 hover:text-red-800">
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
