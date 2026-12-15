import { useState } from 'react';
import TaskCard from '../tasks/TaskCard.jsx';
import { KANBAN_COLUMNS } from '../../utils/constants.js';

export default function KanbanBoard({ tasks = [], onStatusChange, onEdit, onDelete }) {
  const [dragOverCol, setDragOverCol] = useState(null);

  const byStatus = (key) => tasks.filter((t) => t.status === key);

  const handleDragOver = (e, colKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCol !== colKey) setDragOverCol(colKey);
  };

  const handleDragLeave = (e, colKey) => {
    if (!e.currentTarget.contains(e.relatedTarget) && dragOverCol === colKey) {
      setDragOverCol(null);
    }
  };

  const handleDrop = (e, colKey) => {
    e.preventDefault();
    setDragOverCol(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId || !onStatusChange) return;
    const task = tasks.find((t) => t._id === taskId);
    if (task && task.status !== colKey) {
      onStatusChange(task, colKey);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {KANBAN_COLUMNS.map((col) => {
        const colTasks = byStatus(col.key);
        const isOver = dragOverCol === col.key;

        return (
          <section
            key={col.key}
            onDragOver={(e) => handleDragOver(e, col.key)}
            onDragLeave={(e) => handleDragLeave(e, col.key)}
            onDrop={(e) => handleDrop(e, col.key)}
            aria-label={`${col.label} column`}
            className={`rounded-2xl border border-t-4 ${col.accent} p-3.5 min-h-[260px] transition-colors ${
              isOver
                ? 'bg-indigo-50/70 border-indigo-300 ring-2 ring-indigo-300/60'
                : 'bg-slate-100/80 border-slate-200'
            }`}
          >
            <header className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-sm font-semibold text-slate-800">{col.label}</h3>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${col.badge}`}>
                {colTasks.length}
              </span>
            </header>

            <div className="space-y-2.5">
              {colTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onStatusChange={onStatusChange}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
              {colTasks.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white/40 py-8 px-3 text-center">
                  <p className="text-xs text-slate-400">
                    {isOver ? `Drop here to move to ${col.label}` : 'No tasks in this column'}
                  </p>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
