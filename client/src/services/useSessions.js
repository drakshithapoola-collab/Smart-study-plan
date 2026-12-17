import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

// Loads sessions and reloads them after every change
export function useSessions(path) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(new Date());

  const load = useCallback(async () => {
    try {
      setSessions(await api(path));
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => { load(); }, [load]);

  // Refresh reminder labels every 15 seconds
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  const change = async (request) => {
    try {
      await request();
      await load();
    } catch (e) {
      setError(e.message);
    }
  };
  const toggle = (s) =>
    change(() => api(`/sessions/${s._id}/status`, 'PATCH', { status: s.status === 'Completed' ? 'Pending' : 'Completed' }));
  const remove = (s) => {
    if (window.confirm(`Delete "${s.topic}"?`)) change(() => api(`/sessions/${s._id}`, 'DELETE'));
  };

  return { sessions, loading, error, now, toggle, remove };
}
