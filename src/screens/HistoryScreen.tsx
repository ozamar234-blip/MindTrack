import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthContext } from '../context/AuthContext';
import { getEvents, deleteEvent } from '../api/events';
import { HealthEvent } from '../types';
import { Card } from '../components/common/Card';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { theme } from '../theme';
import { formatDateTime, getIntensityColor, getRelativeTime } from '../utils/helpers';

const LOCATION_LABELS: Record<string, string> = {
  home: '🏠 בית',
  work: '💼 עבודה',
  outdoors: '🌳 בחוץ',
  transport: '🚗 תחבורה',
  social: '👥 חברתי',
  other: '📍 אחר',
};

export const HistoryScreen: React.FC = () => {
  const { user } = useAuthContext();
  const [events, setEvents] = useState<HealthEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    try {
      const data = await getEvents(user.id, 100);
      setEvents(data);
    } catch (err) {
      console.error('History load error:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleDelete = (eventId: string) => {
    Alert.alert('מחיקת אירוע', 'האם אתה בטוח שברצונך למחוק אירוע זה?', [
      { text: 'ביטול', style: 'cancel' },
      {
        text: 'מחק',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEvent(eventId);
            setEvents((prev) => prev.filter((e) => e.id !== eventId));
          } catch (err) {
            Alert.alert('שגיאה', 'לא הצלחנו למחוק את האירוע');
          }
        },
      },
    ]);
  };

  const renderEvent = ({ item }: { item: HealthEvent }) => {
    const intensityColor = getIntensityColor(item.intensity);

    return (
      <Card style={styles.eventCard}>
        <View style={styles.eventHeader}>
          <View style={styles.eventHeaderLeft}>
            <View style={[styles.intensityBadge, { backgroundColor: intensityColor + '20' }]}>
              <Text style={[styles.intensityText, { color: intensityColor }]}>
                {item.intensity}
              </Text>
            </View>
            <View>
              <Text style={styles.eventType}>{item.event_type}</Text>
              <Text style={styles.eventTime}>{getRelativeTime(item.started_at)}</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => handleDelete(item.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="trash-outline" size={18} color={theme.colors.error} />
          </TouchableOpacity>
        </View>

        {/* Details */}
        <View style={styles.detailsRow}>
          {item.location_type && (
            <Text style={styles.detailChip}>
              {LOCATION_LABELS[item.location_type] || item.location_type}
            </Text>
          )}
          <Text style={styles.detailChip}>😴 {item.sleep_hours}h</Text>
          <Text style={styles.detailChip}>😰 {item.stress_level}/10</Text>
        </View>

        {item.pre_symptoms && item.pre_symptoms.length > 0 && (
          <Text style={styles.symptoms} numberOfLines={2}>
            סימפטומים: {item.pre_symptoms.join(', ')}
          </Text>
        )}

        {item.notes && (
          <Text style={styles.notes} numberOfLines={2}>
            {item.notes}
          </Text>
        )}

        <Text style={styles.fullDate}>{formatDateTime(item.started_at)}</Text>
      </Card>
    );
  };

  if (loading) return <LoadingScreen message="טוען היסטוריה..." />;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>📋 היסטוריית אירועים</Text>

      {events.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📝</Text>
          <Text style={styles.emptyTitle}>אין אירועים עדיין</Text>
          <Text style={styles.emptySubtitle}>
            אירועים שתדווח יופיעו כאן
          </Text>
        </View>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={renderEvent}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'right',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  list: {
    padding: theme.spacing.lg,
    paddingTop: 0,
  },
  eventCard: {
    marginBottom: theme.spacing.md,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  eventHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  intensityBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  intensityText: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
  },
  eventType: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    textTransform: 'capitalize',
  },
  eventTime: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  detailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  detailChip: {
    fontSize: theme.fontSize.sm,
    backgroundColor: theme.colors.background,
    paddingVertical: 2,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    color: theme.colors.textSecondary,
    overflow: 'hidden',
  },
  symptoms: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: 'right',
    marginBottom: theme.spacing.xs,
  },
  notes: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    fontStyle: 'italic',
    textAlign: 'right',
    marginBottom: theme.spacing.xs,
  },
  fullDate: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    textAlign: 'left',
    marginTop: theme.spacing.xs,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: theme.spacing.md,
  },
  emptyTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: theme.colors.text,
  },
  emptySubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
  },
});
