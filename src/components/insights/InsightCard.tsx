import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AIInsight } from '../../types';
import { Card } from '../common/Card';
import { theme } from '../../theme';
import { formatDate, getConfidenceLabel } from '../../utils/helpers';

interface InsightCardProps {
  insight: AIInsight;
  onDismiss: (id: string) => void;
  onPress: (id: string) => void;
}

const CATEGORY_EMOJI: Record<string, string> = {
  sleep: '😴',
  food: '🍽️',
  stress: '😰',
  location: '📍',
  time: '🕐',
  weather: '🌤️',
  activity: '🏃',
};

export const InsightCard: React.FC<InsightCardProps> = ({ insight, onDismiss, onPress }) => {
  return (
    <TouchableOpacity onPress={() => onPress(insight.id)} activeOpacity={0.8}>
      <Card style={!insight.is_read ? [styles.card, styles.unreadCard] : styles.card}>
        <View style={styles.header}>
          <Text style={styles.emoji}>
            {CATEGORY_EMOJI[insight.category] || '💡'}
          </Text>
          {!insight.is_read && <View style={styles.unreadDot} />}
          <TouchableOpacity
            onPress={() => onDismiss(insight.id)}
            style={styles.dismissButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close-circle-outline" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.text}>{insight.insight_text}</Text>

        <View style={styles.footer}>
          {/* Confidence bar */}
          <View style={styles.confidenceRow}>
            <Text style={styles.confidenceLabel}>
              ביטחון: {getConfidenceLabel(insight.confidence)}
            </Text>
            <View style={styles.confidenceTrack}>
              <View
                style={[
                  styles.confidenceFill,
                  { width: `${insight.confidence * 100}%` },
                ]}
              />
            </View>
          </View>

          <Text style={styles.date}>
            {formatDate(insight.generated_at)} • {insight.events_analyzed} אירועים
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing.md,
  },
  unreadCard: {
    borderWidth: 1,
    borderColor: theme.colors.primary + '40',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  emoji: {
    fontSize: 24,
    marginRight: theme.spacing.sm,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary,
    marginLeft: theme.spacing.sm,
  },
  dismissButton: {
    marginLeft: 'auto',
  },
  text: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    lineHeight: 22,
    textAlign: 'right',
    marginBottom: theme.spacing.md,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.sm,
  },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  confidenceLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  confidenceTrack: {
    flex: 1,
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: theme.colors.accent,
    borderRadius: 2,
  },
  date: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    textAlign: 'right',
  },
});
