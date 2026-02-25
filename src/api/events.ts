import { supabase } from './supabase';
import { EventFormData, HealthEvent } from '../types';

export const createEvent = async (userId: string, formData: EventFormData): Promise<HealthEvent> => {
  const now = new Date();
  const { data, error } = await supabase
    .from('events')
    .insert({
      user_id: userId,
      ...formData,
      day_of_week: now.getDay(),
      hour_of_day: now.getHours(),
      started_at: now.toISOString(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const getEvents = async (
  userId: string,
  limit: number = 50,
  offset: number = 0
): Promise<HealthEvent[]> => {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('user_id', userId)
    .order('started_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return data;
};

export const getEventsByDateRange = async (
  userId: string,
  startDate: string,
  endDate: string
): Promise<HealthEvent[]> => {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('user_id', userId)
    .gte('started_at', startDate)
    .lte('started_at', endDate)
    .order('started_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const getEventCount = async (userId: string): Promise<number> => {
  const { count, error } = await supabase
    .from('events')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId);
  if (error) throw error;
  return count ?? 0;
};

export const deleteEvent = async (eventId: string): Promise<void> => {
  const { error } = await supabase.from('events').delete().eq('id', eventId);
  if (error) throw error;
};
