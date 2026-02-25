import { Theme } from '../types';

export const theme: Theme = {
  colors: {
    primary: '#4A90D9',       // Blue - calm, trustworthy
    secondary: '#6C5CE7',     // Purple - wellness
    accent: '#00B894',        // Green - health, positivity
    background: '#F8F9FD',    // Light gray-blue
    surface: '#FFFFFF',
    text: '#2D3436',
    textSecondary: '#636E72',
    error: '#E17055',
    success: '#00B894',
    warning: '#FDCB6E',
    border: '#DFE6E9',
    emergency: '#FF6B6B',     // Red for emergency/log event button
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 },
  borderRadius: { sm: 8, md: 12, lg: 16, full: 9999 },
  fontSize: { xs: 10, sm: 12, md: 14, lg: 16, xl: 20, xxl: 24, xxxl: 32 },
};
