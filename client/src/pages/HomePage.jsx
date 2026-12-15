import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects.js';
import { projectApi } from '../api/projects.js';
import { useToast } from '../components/common/ToastProvider.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import ProjectModal from '../components/projects/ProjectModal.jsx';
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_STYLES,
} from '../utils/constants.js';
import { formatDisplayDate } from '../utils/date.js';

function StatCard({ label, value, subtext, accent = 'text-slate-900' }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1.5 text-2xl font-bold ${accent}`}>{value}</p>
      {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
    </div>
  );
}

export default function HomePage() {
  const toast = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { projects, stats, loading, error, refetch } = useProjects({
    search,
    status: statusFilter,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openCreateModal = () => {
    setEditingProject(null);
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setModalOpen(true);
  };

  const handleSaveProject = async (payload) => {
    setSaving(true);
    try {
      if (editingProject?._id) {
        await projectApi.update(editingProject._id, payload);
        toast.success('Project updated');
      } else {
        await projectApi.create(payload);
        toast.success('Project created');
      }
      setModalOpen(false);
      setEditingProject(null);
      await refetch();
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await projectApi.remove(deleteTarget._id);
      toast.success(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to delete project');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Boolean(search || statusFilter);
  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setStatusFilter('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Developer Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track projects, monitor task completion progress, and organize work on Kanban boards.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
        >
          + New Project
        </button>
      </div>

      {/* Dashboard Stats */}
      <section aria-label="Workspace statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total Projects"
          value={stats ? stats.totalProjects : '—'}
          subtext={
            stats
              ? `${stats.activeProjects} active · ${stats.completedProjects} completed`
              : error
              ? 'Unavailable'
              : 'Loading metrics…'
          }
        />
        <StatCard
          label="Total Tasks"
          value={stats ? stats.totalTasks : '—'}
          subtext={
            stats
              ? `${stats.completionRate}% overall completion`
              : error
              ? 'Unavailable'
              : 'Loading metrics…'
          }
        />
        <StatCard
          label="Completed Tasks"
          value={stats ? stats.completedTasks : '—'}
          accent="text-emerald-600"
          subtext={stats ? `${stats.completedTasks} of ${stats.totalTasks} done` : ''}
        />
        <StatCard
          label="Pending & In Progress"
          value={stats ? stats.pendingTasks : '—'}
          accent="text-indigo-600"
          subtext={
            stats
              ? `${stats.todoTasks} to do · ${stats.inProgressTasks} in progress${
                  stats.overdueTasks > 0 ? ` · ${stats.overdueTasks} overdue` : ''
                }`
              : ''
          }
        />
      </section>

      {/* Overall Workspace Progress */}
      {stats && stats.totalTasks > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
            <span>Overall Workspace Progress</span>
            <span>{stats.completionRate}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
        </div>
      )}

      {/* Search and Status Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm">
        <div className="flex-1 flex flex-col sm:flex-row gap-3">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search projects by name or description…"
            aria-label="Search projects"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter projects by status"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All statuses</option>
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {PROJECT_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 px-2 py-1"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Loading / Error / Empty States */}
      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 rounded-2xl border border-slate-200 bg-white p-5 animate-pulse">
              <div className="h-5 w-2/3 rounded bg-slate-200" />
              <div className="mt-3 h-3 w-full rounded bg-slate-100" />
              <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
              <div className="mt-8 h-2 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-rose-800">Failed to load projects</p>
            <p className="text-xs text-rose-700 mt-0.5">{error}</p>
          </div>
          <button
            type="button"
            onClick={refetch}
            className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 self-start sm:self-auto"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && projects.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-800">
            {hasActiveFilters ? 'No projects match your filters' : 'No projects yet'}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            {hasActiveFilters
              ? 'Try adjusting your search text or status filter.'
              : 'Create your first project to organize tasks and track sprint progress.'}
          </p>
          <div className="mt-4">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset filters
              </button>
            ) : (
              <button
                type="button"
                onClick={openCreateModal}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                + Create first project
              </button>
            )}
          </div>
        </div>
      )}

      {/* Projects Grid */}
      {!loading && !error && projects.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const taskStats = p.taskStats || { total: 0, todo: 0, inProgress: 0, completed: 0, progress: 0 };
            const status = p.status || 'active';

            return (
              <article
                key={p._id}
                className="rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/projects/${p._id}`}
                    className="text-base font-bold text-slate-900 hover:text-indigo-600 transition-colors break-words"
                  >
                    {p.name}
                  </Link>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      PROJECT_STATUS_STYLES[status] || PROJECT_STATUS_STYLES.active
                    }`}
                  >
                    {PROJECT_STATUS_LABELS[status] || status}
                  </span>
                </div>

                <p className="text-sm text-slate-600 line-clamp-2 min-h-[2.5rem] break-words">
                  {p.description || 'No description provided.'}
                </p>

                {/* Progress Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>
                      {taskStats.completed}/{taskStats.total} tasks completed
                    </span>
                    <span className="font-semibold text-slate-800">{taskStats.progress}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        taskStats.progress === 100 && taskStats.total > 0
                          ? 'bg-emerald-500'
                          : 'bg-indigo-600'
                      }`}
                      style={{ width: `${taskStats.progress}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-500">
                    <span>To Do: {taskStats.todo}</span>
                    <span>·</span>
                    <span>In Progress: {taskStats.inProgress}</span>
                    <span>·</span>
                    <span>Done: {taskStats.completed}</span>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">
                    Created {formatDisplayDate(p.createdAt)}
                  </span>
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/projects/${p._id}`}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      Board
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="text-xs font-medium text-rose-600 hover:text-rose-800"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ProjectModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProject(null);
        }}
        onSubmit={handleSaveProject}
        initialData={editingProject}
        submitting={saving}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Project"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? All tasks associated with this project will also be permanently removed.`
            : ''
        }
        confirmLabel="Delete Project"
        loading={deleting}
      />
    </div>
  );
}
