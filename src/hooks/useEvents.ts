import { useState, useEffect, useCallback } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { getEvents, getEventsByDateRange, createEvent, deleteEvent } from '../api/events';
import { HealthEvent, EventFormData } from '../types';

export const useEvents = (limit: number = 50) => {
  const { user } = useAuthContext();
  const [events, setEvents] = useState<HealthEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getEvents(user.id, limit);
      setEvents(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id, limit]);

  useEffect(() => {
    load();
  }, [load]);

  const add = async (formData: EventFormData) => {
    if (!user?.id) throw new Error('Not authenticated');
    const event = await createEvent(user.id, formData);
    setEvents((prev) => [event, ...prev]);
    return event;
  };

  const remove = async (eventId: string) => {
    await deleteEvent(eventId);
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  return { events, loading, error, refresh: load, add, remove };
};
