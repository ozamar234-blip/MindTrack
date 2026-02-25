import { useState, useEffect, useCallback } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { getInsights, markInsightRead, dismissInsight, runFullAnalysis } from '../api/insights';
import { AIInsight } from '../types';

export const useInsights = () => {
  const { user, profile } = useAuthContext();
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const load = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getInsights(user.id);
      setInsights(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const generate = async () => {
    if (!user?.id) throw new Error('Not authenticated');
    setGenerating(true);
    try {
      const result = await runFullAnalysis(user.id, profile?.locale || 'he');
      if (result.ready) {
        await load();
      }
      return result;
    } finally {
      setGenerating(false);
    }
  };

  const markRead = async (id: string) => {
    await markInsightRead(id);
    setInsights((prev) => prev.map((i) => (i.id === id ? { ...i, is_read: true } : i)));
  };

  const dismiss = async (id: string) => {
    await dismissInsight(id);
    setInsights((prev) => prev.filter((i) => i.id !== id));
  };

  const unreadCount = insights.filter((i) => !i.is_read).length;

  return { insights, loading, error, generating, refresh: load, generate, markRead, dismiss, unreadCount };
};
