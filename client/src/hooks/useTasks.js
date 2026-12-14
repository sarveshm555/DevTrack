import { useCallback, useEffect, useState } from 'react';
import { taskApi } from '../api/tasks.js';

export function useTasks(params = {}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskApi.list(params);
      setTasks(data);
      setError(null);
    } catch (e) {
      setError(e.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { load(); }, [load]);

  return { data: tasks, tasks, loading, error, refetch: load };
}

export default useTasks;
