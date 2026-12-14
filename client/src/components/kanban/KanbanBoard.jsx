import TaskCard from '../tasks/TaskCard.jsx';
import { KANBAN_COLUMNS } from '../../utils/constants.js';

export default function KanbanBoard({ tasks = [], onStatusChange, onDelete }) {
  const byStatus = (key) => tasks.filter((t) => t.status === key);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {KANBAN_COLUMNS.map((col) => (
        <div key={col.key} className="bg-gray-100 rounded-xl p-3 min-h-[200px]">
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex justify-between">
            <span>{col.label}</span>
            <span className="text-gray-400">{byStatus(col.key).length}</span>
          </h3>
          <div className="space-y-2">
            {byStatus(col.key).map((task) => (
              <TaskCard key={task._id} task={task} onStatusChange={onStatusChange} onDelete={onDelete} />
            ))}
            {byStatus(col.key).length === 0 && (
              <p className="text-xs text-gray-400 text-center py-6">No tasks</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
