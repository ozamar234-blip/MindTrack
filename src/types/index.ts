// ===================================================
// MindTrack Type Definitions
// ===================================================

// === Auth ===
export interface UserProfile {
  id: string;
  display_name: string | null;
  date_of_birth: string | null;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
  primary_condition: 'anxiety' | 'epilepsy' | 'migraine' | 'digestive' | 'general' | null;
  timezone: string;
  locale: string;
  onboarding_completed: boolean;
  notifications_enabled: boolean;
  morning_reminder_time: string;
  evening_reminder_time: string;
  created_at: string;
  updated_at: string;
}

// === Events ===
export interface HealthEvent {
  id: string;
  user_id: string;
  event_type: string;
  intensity: number; // 1-10
  pre_symptoms: string[];
  recent_food: string[];
  food_notes: string | null;
  location_type: 'home' | 'work' | 'outdoors' | 'transport' | 'social' | 'other';
  location_lat: number | null;
  location_lng: number | null;
  sleep_hours: number;
  stress_level: number; // 1-10
  notes: string | null;
  weather_temp: number | null;
  weather_condition: string | null;
  day_of_week: number;
  hour_of_day: number;
  duration_minutes: number | null;
  started_at: string;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventFormData {
  event_type: string;
  intensity: number;
  pre_symptoms: string[];
  recent_food: string[];
  food_notes: string;
  location_type: string;
  sleep_hours: number;
  stress_level: number;
  notes: string;
}

// === Daily Check-in ===
export interface DailyCheckin {
  id: string;
  user_id: string;
  checkin_type: 'morning' | 'evening';
  checkin_date: string;
  mood: number; // 1-5
  energy_level: number | null;
  sleep_quality: number | null;
  sleep_hours: number | null;
  stress_level: number | null;
  physical_activity: 'none' | 'light' | 'moderate' | 'intense' | null;
  notes: string | null;
  created_at: string;
}

export interface CheckinFormData {
  checkin_type: 'morning' | 'evening';
  mood: number;
  energy_level: number;
  sleep_quality?: number;
  sleep_hours?: number;
  stress_level: number;
  physical_activity: string;
  notes: string;
}

// === AI Insights ===
export interface AIInsight {
  id: string;
  user_id: string;
  insight_text: string;
  insight_type: 'correlation' | 'pattern' | 'trend' | 'recommendation';
  category: 'sleep' | 'food' | 'stress' | 'location' | 'time' | 'weather' | 'activity';
  confidence: number; // 0-1
  data_start_date: string;
  data_end_date: string;
  events_analyzed: number;
  is_read: boolean;
  is_dismissed: boolean;
  generated_at: string;
  raw_analysis: Record<string, any> | null;
}

// === Options (for selectors) ===
export interface SymptomOption {
  id: string;
  name_he: string;
  name_en: string;
  category: 'physical' | 'emotional' | 'cognitive';
  icon: string;
  sort_order: number;
  is_active: boolean;
}

export interface FoodOption {
  id: string;
  name_he: string;
  name_en: string;
  category: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
}

// === Breathing ===
export interface BreathingSession {
  id: string;
  user_id: string;
  exercise_type: 'box_breathing' | '4_7_8';
  duration_seconds: number;
  completed: boolean;
  related_event_id: string | null;
  created_at: string;
}

// === Navigation ===
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  EventLog: { fromEmergency?: boolean };
  Breathing: { afterEvent?: boolean; eventId?: string };
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Dashboard: undefined;
  Insights: undefined;
  History: undefined;
  Settings: undefined;
};

// === Theme ===
export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    error: string;
    success: string;
    warning: string;
    border: string;
    emergency: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    full: number;
  };
  fontSize: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    xxxl: number;
  };
}
