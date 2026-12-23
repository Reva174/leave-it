import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import type { LeaveRecord } from '../types';

export function useRecords() {
  const { user } = useAuth();
  const [records, setRecords] = useState<LeaveRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try { setRecords(await api.listRecords(user)); setError(''); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not load your requests.'); }
    finally { setLoading(false); }
  }, [user]);
  useEffect(() => { void refresh(); }, [refresh]);
  const upsert = useCallback((record: LeaveRecord) => setRecords((list) => [record, ...list.filter((item) => item.id !== record.id)]), []);
  const remove = useCallback((id: string) => setRecords((list) => list.filter((item) => item.id !== id)), []);
  return { records, setRecords, loading, error, refresh, upsert, remove };
}
