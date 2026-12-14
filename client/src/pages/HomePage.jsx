import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects.js';
import { projectApi } from '../api/projects.js';

export default function HomePage() {
  const { data: projects, loading, error, refetch } = useProjects();
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState(null);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim()) {
      setFormError('Project name is required');
      return;
    }
    setCreating(true);
    try {
      await projectApi.create({ name: name.trim() });
      setName('');
      await refetch();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try {
      await projectApi.remove(id);
      await refetch();
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
        <p className="text-sm text-gray-500 mt-1">Create a project, then open it to manage tasks on the Kanban board.</p>
      </div>

      <form onSubmit={handleCreate} className="flex gap-2 max-w-xl">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New project name"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={creating}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {creating ? 'Creating…' : 'Create project'}
        </button>
      </form>
      {formError && <p className="text-sm text-red-600">{formError}</p>}

      {loading && <p className="text-sm text-gray-500">Loading projects…</p>}
      {error && <p className="text-sm text-red-600">Failed to load projects: {error}</p>}

      {!loading && !error && projects.length === 0 && (
        <p className="text-sm text-gray-500">No projects yet. Create your first one above.</p>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <div key={p._id} className="bg-white rounded-xl border shadow-sm p-4 flex flex-col gap-2">
            <Link to={`/projects/${p._id}`} className="font-semibold text-gray-900 hover:text-indigo-600">
              {p.name}
            </Link>
            {p.description && <p className="text-sm text-gray-600 line-clamp-2">{p.description}</p>}
            <div className="mt-auto flex items-center justify-between">
              <span className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</span>
              <button onClick={() => handleDelete(p._id)} className="text-xs text-red-600 hover:text-red-800">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
