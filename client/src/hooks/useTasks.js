import { useCallback, useEffect, useState } from 'react';
import { taskApi } from '../api/tasks.js';

export function useTasks(params = {}, options = {}) {
  const { enabled = true } = options;
  const {
    project = '',
    status = '',
    priority = '',
    search = '',
    sortBy = 'createdAt',
    order = 'desc',
  } = params;

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const data = await taskApi.list({ project, status, priority, search, sortBy, order });
      setTasks(data);
      setError(null);
    } catch (e) {
      setError(e.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [enabled, project, status, priority, search, sortBy, order]);

  useEffect(() => {
    load();
  }, [load]);

  return { data: tasks, tasks, setTasks, loading, error, refetch: load };
}

export default useTasks;
