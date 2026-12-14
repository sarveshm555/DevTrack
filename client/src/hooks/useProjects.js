import { useCallback, useEffect, useState } from 'react';
import { projectApi } from '../api/projects.js';

export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await projectApi.list();
      setProjects(data);
      setError(null);
    } catch (e) {
      setError(e.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { data: projects, projects, loading, error, refetch: load };
}

export default useProjects;
