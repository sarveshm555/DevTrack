import { useCallback, useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { projectApi } from '../api/projects.js';
import { taskApi } from '../api/tasks.js';
import { useTasks } from '../hooks/useTasks.js';
import { useToast } from '../components/common/ToastProvider.jsx';
import KanbanBoard from '../components/kanban/KanbanBoard.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import ProjectModal from '../components/projects/ProjectModal.jsx';
import TaskModal from '../components/tasks/TaskModal.jsx';
import {
  KANBAN_COLUMNS,
  PRIORITIES,
  PRIORITY_LABELS,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_STYLES,
  TASK_SORT_OPTIONS,
} from '../utils/constants.js';

export default function ProjectBoardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [project, setProject] = useState(null);
  const [projectLoading, setProjectLoading] = useState(true);
  const [projectError, setProjectError] = useState(null);

  // Search, filter & sort controls
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortOption, setSortOption] = useState('createdAt:desc');

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const [sortBy, order] = sortOption.split(':');

  const loadProject = useCallback(async () => {
    setProjectLoading(true);
    try {
      const data = await projectApi.get(id);
      setProject(data);
      setProjectError(null);
    } catch (e) {
      setProjectError(e.message || 'Failed to load project');
    } finally {
      setProjectLoading(false);
    }
  }, [id]);

  const refreshProjectSummary = useCallback(async () => {
    try {
      const data = await projectApi.get(id);
      setProject(data);
    } catch {
      // Non-blocking summary refresh
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const {
    tasks,
    setTasks,
    loading: tasksLoading,
    error: tasksError,
    refetch: refetchTasks,
  } = useTasks(
    {
      project: id,
      status: statusFilter,
      priority: priorityFilter,
      search,
      sortBy,
      order,
    },
    { enabled: Boolean(project && !projectError) }
  );

  // Modals state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [savingTask, setSavingTask] = useState(false);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [savingProject, setSavingProject] = useState(false);

  const [deleteTaskTarget, setDeleteTaskTarget] = useState(null);
  const [deletingTask, setDeletingTask] = useState(false);

  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);

  const handleSaveTask = async (payload) => {
    setSavingTask(true);
    try {
      if (editingTask?._id) {
        await taskApi.update(editingTask._id, payload);
        toast.success('Task updated');
      } else {
        await taskApi.create(payload);
        toast.success('Task created');
      }
      setTaskModalOpen(false);
      setEditingTask(null);
      await Promise.all([refetchTasks(), refreshProjectSummary()]);
    } finally {
      setSavingTask(false);
    }
  };

  const handleStatusChange = async (task, nextStatus) => {
    const previousTasks = tasks;
    setTasks((prev) => prev.map((t) => (t._id === task._id ? { ...t, status: nextStatus } : t)));

    try {
      const updated = await taskApi.updateStatus(task._id, nextStatus);
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      toast.success(`Moved "${task.title}" to ${KANBAN_COLUMNS.find((c) => c.key === nextStatus)?.label || nextStatus}`);
      await Promise.all([refreshProjectSummary(), statusFilter ? refetchTasks() : Promise.resolve()]);
    } catch (err) {
      setTasks(previousTasks);
      toast.error(err.message || 'Failed to update task status');
    }
  };

  const handleConfirmDeleteTask = async () => {
    if (!deleteTaskTarget) return;
    setDeletingTask(true);
    try {
      await taskApi.remove(deleteTaskTarget._id);
      setTasks((prev) => prev.filter((t) => t._id !== deleteTaskTarget._id));
      toast.success(`Deleted "${deleteTaskTarget.title}"`);
      setDeleteTaskTarget(null);
      await refreshProjectSummary();
    } catch (err) {
      toast.error(err.message || 'Failed to delete task');
    } finally {
      setDeletingTask(false);
    }
  };

  const handleSaveProject = async (payload) => {
    setSavingProject(true);
    try {
      const updated = await projectApi.update(id, payload);
      setProject((prev) => ({ ...prev, ...updated }));
      toast.success('Project updated');
      setProjectModalOpen(false);
    } finally {
      setSavingProject(false);
    }
  };

  const handleConfirmDeleteProject = async () => {
    setDeletingProject(true);
    try {
      await projectApi.remove(id);
      toast.success('Project deleted');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Failed to delete project');
      setDeletingProject(false);
    }
  };

  const hasFilters = Boolean(search || statusFilter || priorityFilter || sortOption !== 'createdAt:desc');
  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setSortOption('createdAt:desc');
  };

  if (projectLoading) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 rounded-2xl bg-slate-100 border border-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (projectError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 space-y-3">
        <h1 className="text-lg font-bold text-rose-900">Unable to load project</h1>
        <p className="text-sm text-rose-700">{projectError}</p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadProject}
            className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
          <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline">
            ← Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!project) return null;

  const taskStats = project.taskStats || { total: 0, todo: 0, inProgress: 0, completed: 0, progress: 0 };
  const projStatus = project.status || 'active';

  return (
    <div className="space-y-6">
      {/* Project Header */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5">
            <Link to="/" className="inline-flex items-center text-xs font-semibold text-indigo-600 hover:underline">
              ← Back to Dashboard
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900 break-words">{project.name}</h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  PROJECT_STATUS_STYLES[projStatus] || PROJECT_STATUS_STYLES.active
                }`}
              >
                {PROJECT_STATUS_LABELS[projStatus] || projStatus}
              </span>
            </div>
            {project.description && (
              <p className="text-sm text-slate-600 max-w-3xl break-words">{project.description}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setProjectModalOpen(true)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Edit Project
            </button>
            <button
              type="button"
              onClick={() => setDeleteProjectOpen(true)}
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              Delete Project
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm"
            >
              + New Task
            </button>
          </div>
        </div>

        {/* Project Progress Summary */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 mb-1.5">
            <span>
              {taskStats.total} total task(s) · {taskStats.todo} To Do · {taskStats.inProgress} In Progress ·{' '}
              {taskStats.completed} Completed
            </span>
            <span className="font-semibold text-slate-900">{taskStats.progress}% complete</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                taskStats.progress === 100 && taskStats.total > 0 ? 'bg-emerald-500' : 'bg-indigo-600'
              }`}
              style={{ width: `${taskStats.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-1 gap-2.5">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search tasks by title or description…"
            aria-label="Search tasks"
            className="lg:flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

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
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 px-2 py-1 self-end lg:self-auto"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Tasks Load Error */}
      {tasksError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-center justify-between">
          <p className="text-xs font-medium text-rose-700">Failed to load tasks: {tasksError}</p>
          <button
            type="button"
            onClick={refetchTasks}
            className="text-xs font-semibold text-rose-700 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Kanban Board */}
      {tasksLoading && tasks.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 rounded-2xl bg-slate-100 border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <KanbanBoard
          tasks={tasks}
          onStatusChange={handleStatusChange}
          onEdit={(task) => {
            setEditingTask(task);
            setTaskModalOpen(true);
          }}
          onDelete={(task) => setDeleteTaskTarget(task)}
        />
      )}

      {/* Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        initialData={editingTask}
        lockedProjectId={id}
        submitting={savingTask}
      />

      <ProjectModal
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onSubmit={handleSaveProject}
        initialData={project}
        submitting={savingProject}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTaskTarget)}
        onClose={() => setDeleteTaskTarget(null)}
        onConfirm={handleConfirmDeleteTask}
        title="Delete Task"
        message={
          deleteTaskTarget
            ? `Are you sure you want to delete "${deleteTaskTarget.title}"?`
            : ''
        }
        confirmLabel="Delete Task"
        loading={deletingTask}
      />

      <ConfirmModal
        isOpen={deleteProjectOpen}
        onClose={() => setDeleteProjectOpen(false)}
        onConfirm={handleConfirmDeleteProject}
        title="Delete Project"
        message={`Are you sure you want to delete "${project.name}" and all ${taskStats.total} of its tasks?`}
        confirmLabel="Delete Project"
        loading={deletingProject}
      />
    </div>
  );
}
