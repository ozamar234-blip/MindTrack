import { supabase } from './supabase';
import { AIInsight, HealthEvent, DailyCheckin } from '../types';
import { getCheckinsByDateRange } from './checkins';
import { getEventsByDateRange } from './events';

// Constants
const MIN_EVENTS_FOR_ANALYSIS = 5;

// ===================================================
// LAYER 1: Statistical Analysis
// ===================================================
interface CorrelationResult {
  factor: string;
  category: string;
  correlation: number;
  occurrences: number;
  total_events: number;
  description: string;
}

export const analyzePatterns = (events: HealthEvent[], _checkins: DailyCheckin[]): CorrelationResult[] => {
  const results: CorrelationResult[] = [];

  if (events.length < MIN_EVENTS_FOR_ANALYSIS) return results;

  // --- Sleep Analysis ---
  const sleepData = events.filter(e => e.sleep_hours != null);
  if (sleepData.length >= 3) {
    const avgSleep = sleepData.reduce((sum, e) => sum + e.sleep_hours, 0) / sleepData.length;
    const lowSleepEvents = sleepData.filter(e => e.sleep_hours < 5);
    if (lowSleepEvents.length >= 2) {
      results.push({
        factor: 'low_sleep',
        category: 'sleep',
        correlation: lowSleepEvents.length / sleepData.length,
        occurrences: lowSleepEvents.length,
        total_events: sleepData.length,
        description: `${Math.round((lowSleepEvents.length / sleepData.length) * 100)}% of events occurred after less than 5 hours of sleep (avg: ${avgSleep.toFixed(1)}h)`,
      });
    }
  }

  // --- Time-of-Day Analysis ---
  const hourBuckets: Record<string, number> = { morning: 0, afternoon: 0, evening: 0, night: 0 };
  events.forEach(e => {
    const h = e.hour_of_day;
    if (h >= 6 && h < 12) hourBuckets.morning++;
    else if (h >= 12 && h < 17) hourBuckets.afternoon++;
    else if (h >= 17 && h < 22) hourBuckets.evening++;
    else hourBuckets.night++;
  });
  const peakTime = Object.entries(hourBuckets).sort((a, b) => b[1] - a[1])[0];
  if (peakTime[1] >= events.length * 0.4) {
    results.push({
      factor: `peak_${peakTime[0]}`,
      category: 'time',
      correlation: peakTime[1] / events.length,
      occurrences: peakTime[1],
      total_events: events.length,
      description: `${Math.round((peakTime[1] / events.length) * 100)}% of events happen during ${peakTime[0]}`,
    });
  }

  // --- Day-of-Week Analysis ---
  const dayBuckets: number[] = [0, 0, 0, 0, 0, 0, 0];
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  events.forEach(e => { dayBuckets[e.day_of_week]++; });
  const peakDay = dayBuckets.indexOf(Math.max(...dayBuckets));
  if (dayBuckets[peakDay] >= events.length * 0.25) {
    results.push({
      factor: `peak_day_${peakDay}`,
      category: 'time',
      correlation: dayBuckets[peakDay] / events.length,
      occurrences: dayBuckets[peakDay],
      total_events: events.length,
      description: `${dayNames[peakDay]} has the most events (${dayBuckets[peakDay]} out of ${events.length})`,
    });
  }

  // --- Food Correlation Analysis ---
  const foodCounts: Record<string, number> = {};
  events.forEach(e => {
    e.recent_food?.forEach(food => {
      foodCounts[food] = (foodCounts[food] || 0) + 1;
    });
  });
  Object.entries(foodCounts)
    .filter(([_, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .forEach(([food, count]) => {
      results.push({
        factor: `food_${food}`,
        category: 'food',
        correlation: count / events.length,
        occurrences: count,
        total_events: events.length,
        description: `${food} was consumed before ${Math.round((count / events.length) * 100)}% of events`,
      });
    });

  // --- Stress Level Analysis ---
  const highStressEvents = events.filter(e => e.stress_level >= 7);
  if (highStressEvents.length >= 3) {
    results.push({
      factor: 'high_stress',
      category: 'stress',
      correlation: highStressEvents.length / events.length,
      occurrences: highStressEvents.length,
      total_events: events.length,
      description: `${Math.round((highStressEvents.length / events.length) * 100)}% of events occurred during high stress levels (7+)`,
    });
  }

  // --- Location Analysis ---
  const locationCounts: Record<string, number> = {};
  events.forEach(e => {
    if (e.location_type) locationCounts[e.location_type] = (locationCounts[e.location_type] || 0) + 1;
  });
  const topLocation = Object.entries(locationCounts).sort((a, b) => b[1] - a[1])[0];
  if (topLocation && topLocation[1] >= events.length * 0.35) {
    results.push({
      factor: `location_${topLocation[0]}`,
      category: 'location',
      correlation: topLocation[1] / events.length,
      occurrences: topLocation[1],
      total_events: events.length,
      description: `${Math.round((topLocation[1] / events.length) * 100)}% of events occur at ${topLocation[0]}`,
    });
  }

  return results.sort((a, b) => b.correlation - a.correlation);
};

// ===================================================
// LAYER 2: LLM Natural Language Insights (Claude API)
// ===================================================
export const generateNaturalLanguageInsights = async (
  correlations: CorrelationResult[],
  events: HealthEvent[],
  locale: string = 'he'
): Promise<string[]> => {
  const { data, error } = await supabase.functions.invoke('generate-insights', {
    body: {
      correlations,
      event_summary: {
        total_events: events.length,
        date_range: {
          start: events[events.length - 1]?.started_at,
          end: events[0]?.started_at,
        },
        avg_intensity: events.reduce((s, e) => s + e.intensity, 0) / events.length,
      },
      locale,
    },
  });

  if (error) throw error;
  return data.insights;
};

// ===================================================
// LAYER 3: Save & Retrieve Insights
// ===================================================
export const saveInsights = async (
  userId: string,
  insights: string[],
  correlations: CorrelationResult[],
  events: HealthEvent[]
): Promise<AIInsight[]> => {
  const insightRecords = insights.map((text, i) => ({
    user_id: userId,
    insight_text: text,
    insight_type: i === 0 ? 'correlation' : 'pattern',
    category: correlations[i]?.category || 'general',
    confidence: correlations[i]?.correlation || 0.5,
    data_start_date: events[events.length - 1]?.started_at?.split('T')[0],
    data_end_date: events[0]?.started_at?.split('T')[0],
    events_analyzed: events.length,
    raw_analysis: { correlations: correlations[i] || null },
  }));

  const { data, error } = await supabase
    .from('ai_insights')
    .insert(insightRecords)
    .select();
  if (error) throw error;
  return data;
};

export const getInsights = async (userId: string, limit: number = 20): Promise<AIInsight[]> => {
  const { data, error } = await supabase
    .from('ai_insights')
    .select('*')
    .eq('user_id', userId)
    .eq('is_dismissed', false)
    .order('generated_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
};

export const markInsightRead = async (insightId: string): Promise<void> => {
  await supabase.from('ai_insights').update({ is_read: true }).eq('id', insightId);
};

export const dismissInsight = async (insightId: string): Promise<void> => {
  await supabase.from('ai_insights').update({ is_dismissed: true }).eq('id', insightId);
};

// ===================================================
// Main analysis trigger
// ===================================================
export const runFullAnalysis = async (userId: string, locale: string = 'he') => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const events = await getEventsByDateRange(userId, thirtyDaysAgo.toISOString(), new Date().toISOString());

  if (events.length < MIN_EVENTS_FOR_ANALYSIS) {
    return { ready: false, eventsNeeded: MIN_EVENTS_FOR_ANALYSIS - events.length };
  }

  const checkins = await getCheckinsByDateRange(
    userId,
    thirtyDaysAgo.toISOString().split('T')[0],
    new Date().toISOString().split('T')[0]
  );

  const correlations = analyzePatterns(events, checkins);
  const naturalInsights = await generateNaturalLanguageInsights(correlations, events, locale);
  const savedInsights = await saveInsights(userId, naturalInsights, correlations, events);

  return { ready: true, insights: savedInsights };
};
