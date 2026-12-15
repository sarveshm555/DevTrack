import { KANBAN_COLUMNS, PRIORITY_LABELS } from '../../utils/constants.js';
import { formatDeadline, isOverdue } from '../../utils/date.js';

const priorityStyles = {
  low: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  medium: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  high: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
};

export default function TaskCard({
  task,
  onMove,
  onStatusChange,
  onEdit,
  onDelete,
  draggable = true,
}) {
  const idx = KANBAN_COLUMNS.findIndex((c) => c.key === task.status);
  const canLeft = idx > 0;
  const canRight = idx >= 0 && idx < KANBAN_COLUMNS.length - 1;
  const overdue = isOverdue(task.deadline, task.status);
  const formattedDeadline = formatDeadline(task.deadline);

  const changeStatus = (nextStatus) => {
    if (!nextStatus || nextStatus === task.status) return;
    if (onStatusChange) onStatusChange(task, nextStatus);
    else if (onMove) onMove(task, nextStatus);
  };

  const move = (dir) => {
    const next = KANBAN_COLUMNS[idx + dir];
    if (next) changeStatus(next.key);
  };

  const handleDragStart = (e) => {
    if (!draggable) return;
    e.dataTransfer.setData('text/plain', task._id);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <article
      draggable={draggable}
      onDragStart={handleDragStart}
      className={`group rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm transition-all hover:shadow-md ${
        draggable ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-900 leading-snug break-words">
          {task.title}
        </h4>
        <span
          className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
            priorityStyles[task.priority] || 'bg-slate-100 text-slate-700'
          }`}
        >
          {PRIORITY_LABELS[task.priority] || task.priority}
        </span>
      </div>

      {task.description && (
        <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed break-words">
          {task.description}
        </p>
      )}

      {formattedDeadline && (
        <div className="mt-2 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
              overdue
                ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {overdue ? 'Overdue · ' : 'Due '}
            {formattedDeadline}
          </span>
        </div>
      )}

      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={!canLeft}
            title="Move to previous column"
            aria-label={`Move ${task.title} left`}
            className="text-xs px-2 py-1 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={!canRight}
            title="Move to next column"
            aria-label={`Move ${task.title} right`}
            className="text-xs px-2 py-1 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            →
          </button>
          <select
            aria-label={`Change status for ${task.title}`}
            value={task.status}
            onChange={(e) => changeStatus(e.target.value)}
            className="ml-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-1 text-[11px] text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {KANBAN_COLUMNS.map((col) => (
              <option key={col.key} value={col.key}>
                {col.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="text-xs font-medium text-rose-600 hover:text-rose-800"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
