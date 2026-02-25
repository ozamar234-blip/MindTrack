import { useState, useEffect, useCallback } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { getTodayCheckins, createCheckin } from '../api/checkins';
import { DailyCheckin, CheckinFormData } from '../types';

export const useCheckins = () => {
  const { user } = useAuthContext();
  const [todayCheckins, setTodayCheckins] = useState<DailyCheckin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getTodayCheckins(user.id);
      setTodayCheckins(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const add = async (formData: CheckinFormData) => {
    if (!user?.id) throw new Error('Not authenticated');
    const checkin = await createCheckin(user.id, formData);
    setTodayCheckins((prev) => [...prev, checkin]);
    return checkin;
  };

  const hasMorningCheckin = todayCheckins.some((c) => c.checkin_type === 'morning');
  const hasEveningCheckin = todayCheckins.some((c) => c.checkin_type === 'evening');

  return { todayCheckins, loading, error, refresh: load, add, hasMorningCheckin, hasEveningCheckin };
};
