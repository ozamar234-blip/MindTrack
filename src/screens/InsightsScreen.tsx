import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
  Alert,
} from 'react-native';
import { useAuthContext } from '../context/AuthContext';
import { getInsights, markInsightRead, dismissInsight, runFullAnalysis } from '../api/insights';
import { getEventCount } from '../api/events';
import { AIInsight } from '../types';
import { InsightCard } from '../components/insights/InsightCard';
import { Button } from '../components/common/Button';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { theme } from '../theme';
import { MIN_EVENTS_FOR_ANALYSIS } from '../utils/constants';

export const InsightsScreen: React.FC = () => {
  const { user, profile } = useAuthContext();
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [eventCount, setEventCount] = useState(0);

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    try {
      const [insightData, count] = await Promise.all([
        getInsights(user.id),
        getEventCount(user.id),
      ]);
      setInsights(insightData);
      setEventCount(count);
    } catch (err) {
      console.error('Failed to load insights:', err);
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

  const handleGenerateInsights = async () => {
    if (!user?.id) return;
    setGenerating(true);
    try {
      const result = await runFullAnalysis(user.id, profile?.locale || 'he');
      if (!result.ready) {
        Alert.alert(
          'צריך עוד נתונים',
          `נדרשים עוד ${result.eventsNeeded} אירועים כדי לנתח דפוסים. המשך לדווח!`
        );
      } else {
        await loadData();
        Alert.alert('הצלחה!', 'נוצרו תובנות חדשות מבוססות על הנתונים שלך.');
      }
    } catch (err: any) {
      Alert.alert('שגיאה', 'לא הצלחנו ליצור תובנות. נסה שנית מאוחר יותר.');
      console.error('Generate insights error:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleDismiss = async (insightId: string) => {
    try {
      await dismissInsight(insightId);
      setInsights((prev) => prev.filter((i) => i.id !== insightId));
    } catch (err) {
      console.error('Dismiss error:', err);
    }
  };

  const handlePress = async (insightId: string) => {
    try {
      await markInsightRead(insightId);
      setInsights((prev) =>
        prev.map((i) => (i.id === insightId ? { ...i, is_read: true } : i))
      );
    } catch (err) {
      console.error('Mark read error:', err);
    }
  };

  if (loading) return <LoadingScreen message="טוען תובנות..." />;

  const eventsNeeded = Math.max(0, MIN_EVENTS_FOR_ANALYSIS - eventCount);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>💡 תובנות AI</Text>
        <Button
          title={generating ? 'מנתח...' : 'נתח עכשיו'}
          onPress={handleGenerateInsights}
          loading={generating}
          variant="outline"
          size="sm"
          disabled={generating || eventCount < MIN_EVENTS_FOR_ANALYSIS}
        />
      </View>

      {eventCount < MIN_EVENTS_FOR_ANALYSIS ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📊</Text>
          <Text style={styles.emptyTitle}>צריך עוד קצת נתונים</Text>
          <Text style={styles.emptySubtitle}>
            המשך לדווח על אירועים. עוד {eventsNeeded} אירועים ונוכל לנתח!
          </Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${(eventCount / MIN_EVENTS_FOR_ANALYSIS) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {eventCount}/{MIN_EVENTS_FOR_ANALYSIS}
            </Text>
          </View>
        </View>
      ) : insights.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🔍</Text>
          <Text style={styles.emptyTitle}>אין תובנות עדיין</Text>
          <Text style={styles.emptySubtitle}>לחץ על "נתח עכשיו" כדי ליצור תובנות</Text>
        </View>
      ) : (
        <FlatList
          data={insights}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <InsightCard
              insight={item}
              onDismiss={handleDismiss}
              onPress={handlePress}
            />
          )}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
  },
  list: {
    padding: theme.spacing.lg,
    paddingTop: 0,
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
    marginBottom: theme.spacing.sm,
  },
  emptySubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: theme.spacing.lg,
  },
  progressContainer: {
    width: '80%',
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: theme.spacing.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.accent,
    borderRadius: 4,
  },
  progressText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
});
