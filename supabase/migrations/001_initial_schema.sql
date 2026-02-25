-- ===================================================
-- MindTrack Database Schema
-- Health Event Tracker with AI Correlation Analysis
-- ===================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===================================================
-- 1. PROFILES - Extended user profile
-- ===================================================
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  display_name TEXT,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  primary_condition TEXT, -- e.g. 'anxiety', 'epilepsy', 'migraine', 'digestive'
  timezone TEXT DEFAULT 'Asia/Jerusalem',
  locale TEXT DEFAULT 'he',
  onboarding_completed BOOLEAN DEFAULT FALSE,
  notifications_enabled BOOLEAN DEFAULT TRUE,
  morning_reminder_time TIME DEFAULT '08:00',
  evening_reminder_time TIME DEFAULT '21:00',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ===================================================
-- 2. EVENTS - Health episodes (anxiety attack, seizure, etc.)
-- ===================================================
CREATE TABLE public.events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,

  -- Core event data
  event_type TEXT NOT NULL DEFAULT 'general',
  intensity INTEGER NOT NULL CHECK (intensity BETWEEN 1 AND 10),

  -- Questionnaire answers (7 questions)
  pre_symptoms TEXT[],
  recent_food TEXT[],
  food_notes TEXT,
  location_type TEXT,
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,
  sleep_hours NUMERIC(3,1),
  stress_level INTEGER CHECK (stress_level BETWEEN 1 AND 10),
  notes TEXT,

  -- Context (auto-captured)
  weather_temp NUMERIC(4,1),
  weather_condition TEXT,
  day_of_week INTEGER,
  hour_of_day INTEGER,

  -- Metadata
  duration_minutes INTEGER,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ===================================================
-- 3. DAILY_CHECKINS - Morning/evening daily check-ins
-- ===================================================
CREATE TABLE public.daily_checkins (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,

  checkin_type TEXT NOT NULL CHECK (checkin_type IN ('morning', 'evening')),
  checkin_date DATE NOT NULL DEFAULT CURRENT_DATE,

  mood INTEGER NOT NULL CHECK (mood BETWEEN 1 AND 5),
  energy_level INTEGER CHECK (energy_level BETWEEN 1 AND 5),
  sleep_quality INTEGER CHECK (sleep_quality BETWEEN 1 AND 5),
  sleep_hours NUMERIC(3,1),
  stress_level INTEGER CHECK (stress_level BETWEEN 1 AND 5),
  physical_activity TEXT,

  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id, checkin_type, checkin_date)
);

-- ===================================================
-- 4. AI_INSIGHTS - Generated AI correlation insights
-- ===================================================
CREATE TABLE public.ai_insights (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,

  insight_text TEXT NOT NULL,
  insight_type TEXT NOT NULL,
  category TEXT,
  confidence NUMERIC(3,2) CHECK (confidence BETWEEN 0 AND 1),

  data_start_date DATE NOT NULL,
  data_end_date DATE NOT NULL,
  events_analyzed INTEGER NOT NULL,

  is_read BOOLEAN DEFAULT FALSE,
  is_dismissed BOOLEAN DEFAULT FALSE,
  generated_at TIMESTAMPTZ DEFAULT NOW(),

  raw_analysis JSONB
);

-- ===================================================
-- 5. SYMPTOM_OPTIONS - Predefined symptom list
-- ===================================================
CREATE TABLE public.symptom_options (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name_he TEXT NOT NULL,
  name_en TEXT NOT NULL,
  category TEXT NOT NULL,
  icon TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE
);

-- ===================================================
-- 6. FOOD_OPTIONS - Common food items
-- ===================================================
CREATE TABLE public.food_options (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name_he TEXT NOT NULL,
  name_en TEXT NOT NULL,
  category TEXT NOT NULL,
  icon TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE
);

-- ===================================================
-- 7. BREATHING_SESSIONS - Track breathing exercise usage
-- ===================================================
CREATE TABLE public.breathing_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  exercise_type TEXT NOT NULL DEFAULT 'box_breathing',
  duration_seconds INTEGER NOT NULL,
  completed BOOLEAN DEFAULT TRUE,
  related_event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ===================================================
-- ROW LEVEL SECURITY (RLS)
-- ===================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.breathing_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptom_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_options ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Events
CREATE POLICY "Users can view own events" ON public.events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own events" ON public.events FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own events" ON public.events FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own events" ON public.events FOR DELETE USING (auth.uid() = user_id);

-- Daily check-ins
CREATE POLICY "Users can view own checkins" ON public.daily_checkins FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checkins" ON public.daily_checkins FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own checkins" ON public.daily_checkins FOR UPDATE USING (auth.uid() = user_id);

-- AI Insights
CREATE POLICY "Users can view own insights" ON public.ai_insights FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own insights" ON public.ai_insights FOR UPDATE USING (auth.uid() = user_id);

-- Breathing sessions
CREATE POLICY "Users can view own breathing sessions" ON public.breathing_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own breathing sessions" ON public.breathing_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Symptom & Food options: readable by all authenticated users
CREATE POLICY "Authenticated users can read symptoms" ON public.symptom_options FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can read foods" ON public.food_options FOR SELECT USING (auth.role() = 'authenticated');

-- ===================================================
-- INDEXES
-- ===================================================
CREATE INDEX idx_events_user_id ON public.events(user_id);
CREATE INDEX idx_events_started_at ON public.events(started_at DESC);
CREATE INDEX idx_events_user_date ON public.events(user_id, started_at DESC);
CREATE INDEX idx_checkins_user_date ON public.daily_checkins(user_id, checkin_date DESC);
CREATE INDEX idx_insights_user_id ON public.ai_insights(user_id, generated_at DESC);
CREATE INDEX idx_breathing_user_id ON public.breathing_sessions(user_id, created_at DESC);

-- ===================================================
-- FUNCTIONS - Auto-create profile on signup
-- ===================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===================================================
-- SEED DATA
-- ===================================================

INSERT INTO public.symptom_options (name_he, name_en, category, icon, sort_order) VALUES
  ('דופק מהיר', 'Rapid heartbeat', 'physical', '💓', 1),
  ('קוצר נשימה', 'Shortness of breath', 'physical', '😮‍💨', 2),
  ('סחרחורת', 'Dizziness', 'physical', '😵‍💫', 3),
  ('כאב ראש', 'Headache', 'physical', '🤕', 4),
  ('כאב בטן', 'Stomach pain', 'physical', '🤢', 5),
  ('רעד', 'Trembling', 'physical', '🫨', 6),
  ('הזעה', 'Sweating', 'physical', '💦', 7),
  ('מתח בשרירים', 'Muscle tension', 'physical', '💪', 8),
  ('חרדה', 'Anxiety', 'emotional', '😰', 9),
  ('עצבנות', 'Irritability', 'emotional', '😤', 10),
  ('עצב', 'Sadness', 'emotional', '😢', 11),
  ('פחד', 'Fear', 'emotional', '😨', 12),
  ('חוסר מנוחה', 'Restlessness', 'emotional', '😫', 13),
  ('קושי בריכוז', 'Difficulty concentrating', 'cognitive', '🧠', 14),
  ('מחשבות מירוץ', 'Racing thoughts', 'cognitive', '🌀', 15),
  ('בלבול', 'Confusion', 'cognitive', '❓', 16),
  ('עייפות', 'Fatigue', 'physical', '😴', 17),
  ('נימול', 'Numbness/tingling', 'physical', '🫠', 18);

INSERT INTO public.food_options (name_he, name_en, category, icon, sort_order) VALUES
  ('קפה', 'Coffee', 'caffeine', '☕', 1),
  ('תה', 'Tea', 'caffeine', '🍵', 2),
  ('משקה אנרגיה', 'Energy drink', 'caffeine', '⚡', 3),
  ('שוקולד', 'Chocolate', 'sugar', '🍫', 4),
  ('ממתקים', 'Candy/sweets', 'sugar', '🍬', 5),
  ('משקה ממותק', 'Sugary drink', 'sugar', '🥤', 6),
  ('אלכוהול', 'Alcohol', 'alcohol', '🍷', 7),
  ('בירה', 'Beer', 'alcohol', '🍺', 8),
  ('חלב/גבינה', 'Dairy', 'dairy', '🧀', 9),
  ('לחם/פסטה', 'Bread/pasta', 'gluten', '🍞', 10),
  ('מזון מהיר', 'Fast food', 'processed', '🍔', 11),
  ('חטיפים', 'Snacks', 'processed', '🍿', 12),
  ('פירות', 'Fruits', 'healthy', '🍎', 13),
  ('ירקות', 'Vegetables', 'healthy', '🥗', 14),
  ('אגוזים', 'Nuts', 'healthy', '🥜', 15),
  ('דגים', 'Fish', 'healthy', '🐟', 16),
  ('לא אכלתי', 'Didn''t eat', 'other', '🚫', 17);
