import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects.js';
import { useTasks } from '../hooks/useTasks.js';
import { taskApi } from '../api/tasks.js';
import { useToast } from '../components/common/ToastProvider.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import TaskModal from '../components/tasks/TaskModal.jsx';
import {
  KANBAN_COLUMNS,
  PRIORITIES,
  PRIORITY_LABELS,
  TASK_SORT_OPTIONS,
} from '../utils/constants.js';
import { formatDeadline, isOverdue } from '../utils/date.js';

const PRIORITY_STYLES = {
  low: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  medium: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  high: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
};

export default function TasksPage() {
  const toast = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortOption, setSortOption] = useState('createdAt:desc');

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const [sortBy, order] = sortOption.split(':');

  const { projects } = useProjects();
  const { tasks, setTasks, loading, error, refetch } = useTasks({
    project: projectFilter,
    status: statusFilter,
    priority: priorityFilter,
    search,
    sortBy,
    order,
  });

  const projectMap = useMemo(() => {
    const map = new Map();
    for (const p of projects) map.set(p._id, p);
    return map;
  }, [projects]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleSaveTask = async (payload) => {
    setSaving(true);
    try {
      if (editingTask?._id) {
        await taskApi.update(editingTask._id, payload);
        toast.success('Task updated');
      } else {
        await taskApi.create(payload);
        toast.success('Task created');
      }
      setModalOpen(false);
      setEditingTask(null);
      await refetch();
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (task, nextStatus) => {
    const prevTasks = tasks;
    setTasks((prev) => prev.map((t) => (t._id === task._id ? { ...t, status: nextStatus } : t)));
    try {
      const updated = await taskApi.updateStatus(task._id, nextStatus);
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      toast.success('Task status updated');
      if (statusFilter) await refetch();
    } catch (err) {
      setTasks(prevTasks);
      toast.error(err.message || 'Failed to update status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await taskApi.remove(deleteTarget._id);
      setTasks((prev) => prev.filter((t) => t._id !== deleteTarget._id));
      toast.success(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete task');
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Boolean(
    search || projectFilter || statusFilter || priorityFilter || sortOption !== 'createdAt:desc'
  );

  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setProjectFilter('');
    setStatusFilter('');
    setPriorityFilter('');
    setSortOption('createdAt:desc');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Tasks</h1>
          <p className="text-sm text-slate-500 mt-1">
            Search, filter, sort, and update tasks across all projects.
          </p>
        </div>
        <button
          type="button"
          disabled={projects.length === 0}
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
          title={projects.length === 0 ? 'Create a project first' : 'Create a new task'}
          className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
        >
          + New Task
        </button>
      </div>

      {/* Filters & Sort */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search tasks…"
            aria-label="Search all tasks"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            aria-label="Filter by project"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All statuses</option>
            {KANBAN_COLUMNS.map((col) => (
              <option key={col.key} value={col.key}>
                {col.label}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>

          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            aria-label="Sort tasks"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {TASK_SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>

      {/* Loading / Error / Empty / List */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 flex items-center justify-between">
          <p className="text-sm text-rose-700">Failed to load tasks: {error}</p>
          <button
            type="button"
            onClick={refetch}
            className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && tasks.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-800">
            {hasFilters ? 'No tasks match your filters' : 'No tasks yet'}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            {projects.length === 0
              ? 'Create a project on the Dashboard first, then add tasks to it.'
              : hasFilters
              ? 'Try clearing or modifying your filters.'
              : 'Create a task above or open a project Kanban board.'}
          </p>
          {projects.length === 0 && (
            <Link
              to="/"
              className="mt-4 inline-block rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Go to Dashboard
            </Link>
          )}
        </div>
      )}

      {!loading && !error && tasks.length > 0 && (
        <div className="space-y-2.5">
          {tasks.map((task) => {
            const proj = projectMap.get(task.projectId);
            const overdue = isOverdue(task.deadline, task.status);
            const deadlineLabel = formatDeadline(task.deadline);

            return (
              <article
                key={task._id}
                className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900 break-words">{task.title}</h2>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        PRIORITY_STYLES[task.priority] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {PRIORITY_LABELS[task.priority] || task.priority}
                    </span>
                    {proj && (
                      <Link
                        to={`/projects/${proj._id}`}
                        className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        {proj.name}
                      </Link>
                    )}
                    {deadlineLabel && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          overdue
                            ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {overdue ? 'Overdue · ' : 'Due '}
                        {deadlineLabel}
                      </span>
                    )}
                  </div>
                  {task.description && (
                    <p className="text-xs text-slate-600 line-clamp-2 break-words">{task.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <select
                    aria-label={`Status for ${task.title}`}
                    value={task.status}
                    onChange={(e) => handleStatusChange(task, e.target.value)}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {KANBAN_COLUMNS.map((col) => (
                      <option key={col.key} value={col.key}>
                        {col.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingTask(task);
                      setModalOpen(true);
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(task)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800"
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        initialData={editingTask}
        projects={projects}
        submitting={saving}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message={deleteTarget ? `Are you sure you want to delete "${deleteTarget.title}"?` : ''}
        confirmLabel="Delete Task"
        loading={deleting}
      />
    </div>
  );
}
