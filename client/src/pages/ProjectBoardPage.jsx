import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectApi } from '../api/projects.js';
import { taskApi } from '../api/tasks.js';
import KanbanBoard from '../components/kanban/KanbanBoard.jsx';
import { PRIORITIES } from '../utils/constants.js';

export default function ProjectBoardPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [deadline, setDeadline] = useState('');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [proj, taskList] = await Promise.all([
        projectApi.get(id),
        taskApi.list({ project: id }),
      ]);
      setProject(proj);
      setTasks(taskList);
      setError(null);
    } catch (e) {
      setError(e.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!title.trim()) {
      setFormError('Task title is required');
      return;
    }
    setCreating(true);
    try {
      await taskApi.create({
        projectId: id,
        title: title.trim(),
        priority,
        ...(deadline ? { deadline } : {}),
      });
      setTitle('');
      setDeadline('');
      setPriority('medium');
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (task, status) => {
    try {
      const updated = await taskApi.updateStatus(task._id, status);
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDeleteTask = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await taskApi.remove(task._id);
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
    } catch (err) {
      setFormError(err.message);
    }
  };

  if (loading) return <p className="text-sm text-gray-500">Loading project…</p>;
  if (error) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-red-600">Failed to load project: {error}</p>
        <Link to="/" className="text-sm text-indigo-600 hover:underline">← Back to projects</Link>
      </div>
    );
  }
  if (!project) return null;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/" className="text-sm text-indigo-600 hover:underline">← All projects</Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-1">{project.name}</h1>
        {project.description && <p className="text-sm text-gray-600 mt-1">{project.description}</p>}
        <p className="text-xs text-gray-400 mt-1">{tasks.length} task(s)</p>
      </div>

      <form onSubmit={handleCreateTask} className="flex flex-wrap gap-2 items-end bg-white border rounded-xl p-4">
        <label className="flex-1 min-w-[180px]">
          <span className="block text-xs font-medium text-gray-600 mb-1">Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </label>
        <label>
          <span className="block text-xs font-medium text-gray-600 mb-1">Priority</span>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="block text-xs font-medium text-gray-600 mb-1">Deadline</span>
          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        </label>
        <button type="submit" disabled={creating} className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
          {creating ? 'Adding…' : 'Add task'}
        </button>
      </form>
      {formError && <p className="text-sm text-red-600">{formError}</p>}

      <KanbanBoard tasks={tasks} onStatusChange={handleStatusChange} onDelete={handleDeleteTask} />
    </div>
  );
}
