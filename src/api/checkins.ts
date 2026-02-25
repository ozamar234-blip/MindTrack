import { supabase } from './supabase';
import { CheckinFormData, DailyCheckin } from '../types';

export const createCheckin = async (userId: string, formData: CheckinFormData): Promise<DailyCheckin> => {
  const { data, error } = await supabase
    .from('daily_checkins')
    .insert({ user_id: userId, ...formData })
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const getTodayCheckins = async (userId: string): Promise<DailyCheckin[]> => {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('daily_checkins')
    .select('*')
    .eq('user_id', userId)
    .eq('checkin_date', today);
  if (error) throw error;
  return data;
};

export const getCheckinsByDateRange = async (
  userId: string, startDate: string, endDate: string
): Promise<DailyCheckin[]> => {
  const { data, error } = await supabase
    .from('daily_checkins')
    .select('*')
    .eq('user_id', userId)
    .gte('checkin_date', startDate)
    .lte('checkin_date', endDate)
    .order('checkin_date', { ascending: false });
  if (error) throw error;
  return data;
};
