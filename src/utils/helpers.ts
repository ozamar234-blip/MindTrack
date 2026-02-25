// Utility functions

export const formatDate = (dateString: string, locale: string = 'he'): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString(locale === 'he' ? 'he-IL' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatTime = (dateString: string, locale: string = 'he'): string => {
  const date = new Date(dateString);
  return date.toLocaleTimeString(locale === 'he' ? 'he-IL' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDateTime = (dateString: string, locale: string = 'he'): string => {
  return `${formatDate(dateString, locale)} ${formatTime(dateString, locale)}`;
};

export const getRelativeTime = (dateString: string): string => {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'עכשיו';
  if (diffMins < 60) return `לפני ${diffMins} דקות`;
  if (diffHours < 24) return `לפני ${diffHours} שעות`;
  if (diffDays < 7) return `לפני ${diffDays} ימים`;
  return formatDate(dateString);
};

export const getDayName = (dayOfWeek: number, locale: string = 'he'): string => {
  const hebrewDays = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const englishDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return locale === 'he' ? hebrewDays[dayOfWeek] : englishDays[dayOfWeek];
};

export const getIntensityColor = (intensity: number): string => {
  if (intensity <= 3) return '#00B894'; // Green
  if (intensity <= 6) return '#FDCB6E'; // Yellow
  if (intensity <= 8) return '#E17055'; // Orange
  return '#FF6B6B'; // Red
};

export const getConfidenceLabel = (confidence: number, locale: string = 'he'): string => {
  if (locale === 'he') {
    if (confidence >= 0.8) return 'גבוה';
    if (confidence >= 0.5) return 'בינוני';
    return 'נמוך';
  }
  if (confidence >= 0.8) return 'High';
  if (confidence >= 0.5) return 'Medium';
  return 'Low';
};

export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

export const daysBetween = (date1: string, date2: string): number => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return Math.floor(Math.abs(d2.getTime() - d1.getTime()) / 86400000);
};
