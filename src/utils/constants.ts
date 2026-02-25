// App-wide constants

export const APP_NAME = 'MindTrack';
export const APP_VERSION = '1.0.0';

export const MIN_EVENTS_FOR_ANALYSIS = 5;
export const MIN_DAYS_FOR_ANALYSIS = 21;
export const ANALYSIS_LOOKBACK_DAYS = 30;

export const MOOD_EMOJIS = ['😢', '😕', '😐', '🙂', '😊'] as const;
export const MOOD_LABELS_HE = ['גרוע מאוד', 'לא טוב', 'ככה ככה', 'טוב', 'מצוין'] as const;
export const MOOD_LABELS_EN = ['Very Bad', 'Bad', 'Okay', 'Good', 'Great'] as const;

export const LOCATION_OPTIONS = [
  { key: 'home', label_he: 'בית', label_en: 'Home', icon: '🏠' },
  { key: 'work', label_he: 'עבודה', label_en: 'Work', icon: '💼' },
  { key: 'outdoors', label_he: 'בחוץ', label_en: 'Outdoors', icon: '🌳' },
  { key: 'transport', label_he: 'תחבורה', label_en: 'Transport', icon: '🚗' },
  { key: 'social', label_he: 'אירוע חברתי', label_en: 'Social', icon: '👥' },
  { key: 'other', label_he: 'אחר', label_en: 'Other', icon: '📍' },
] as const;

export const ACTIVITY_OPTIONS = [
  { key: 'none', label_he: 'אין', label_en: 'None', icon: '🚫' },
  { key: 'light', label_he: 'קלה', label_en: 'Light', icon: '🚶' },
  { key: 'moderate', label_he: 'בינונית', label_en: 'Moderate', icon: '🏃' },
  { key: 'intense', label_he: 'אינטנסיבית', label_en: 'Intense', icon: '💪' },
] as const;

export const EVENT_TYPES = [
  { key: 'anxiety', label_he: 'חרדה', label_en: 'Anxiety' },
  { key: 'epilepsy', label_he: 'אפילפסיה', label_en: 'Epilepsy' },
  { key: 'migraine', label_he: 'מיגרנה', label_en: 'Migraine' },
  { key: 'digestive', label_he: 'עיכול', label_en: 'Digestive' },
  { key: 'general', label_he: 'כללי', label_en: 'General' },
] as const;

export const DISCLAIMER_HE = '⚠️ אפליקציה זו מיועדת למעקב אישי בלבד ואינה מהווה תחליף לייעוץ רפואי, אבחון או טיפול מקצועי. אם אתה/את חווה מצוקה רפואית או נפשית, פנה/י לגורם מקצועי מוסמך.';

export const DISCLAIMER_EN = '⚠️ This app is for personal tracking only and is not a substitute for professional medical advice, diagnosis, or treatment. If you are experiencing a medical or mental health emergency, contact a qualified professional.';
