import { useCallback, useEffect, useState } from 'react';
import { projectApi } from '../api/projects.js';

export function useProjects(params = {}) {
  const { search = '', status = '' } = params;
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [projectList, dashboardStats] = await Promise.all([
        projectApi.list({ search, status }),
        projectApi.stats(),
      ]);
      setProjects(projectList);
      setStats(dashboardStats);
      setError(null);
    } catch (e) {
      setError(e.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    load();
  }, [load]);

  return { data: projects, projects, stats, loading, error, refetch: load };
}

export default useProjects;
