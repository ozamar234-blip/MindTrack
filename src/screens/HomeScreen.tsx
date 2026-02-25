import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types';
import { useAuthContext } from '../context/AuthContext';
import { getEvents } from '../api/events';
import { getTodayCheckins } from '../api/checkins';
import { getInsights } from '../api/insights';
import { EmergencyButton } from '../components/event/EmergencyButton';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { theme } from '../theme';
import { MOOD_EMOJIS } from '../utils/constants';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, profile } = useAuthContext();
  const [weekEvents, setWeekEvents] = useState(0);
  const [lastMood, setLastMood] = useState<number | null>(null);
  const [hasCheckinToday, setHasCheckinToday] = useState(false);
  const [unreadInsights, setUnreadInsights] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    try {
      // Get this week's events
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const events = await getEvents(user.id, 100);
      const thisWeekEvents = events.filter(
        (e) => new Date(e.started_at) >= weekAgo
      );
      setWeekEvents(thisWeekEvents.length);

      // Check today's check-ins
      const todayCheckins = await getTodayCheckins(user.id);
      setHasCheckinToday(todayCheckins.length > 0);
      if (todayCheckins.length > 0) {
        setLastMood(todayCheckins[todayCheckins.length - 1].mood);
      }

      // Check unread insights
      const insights = await getInsights(user.id);
      const unread = insights.filter((i) => !i.is_read).length;
      setUnreadInsights(unread);
    } catch (err) {
      console.error('Error loading home data:', err);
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

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'בוקר טוב';
    if (hour < 17) return 'צהריים טובים';
    if (hour < 21) return 'ערב טוב';
    return 'לילה טוב';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>
            {greeting()}, {profile?.display_name || 'שם'}
          </Text>
          <Text style={styles.subGreeting}>איך אתה מרגיש היום?</Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statNumber}>{weekEvents}</Text>
            <Text style={styles.statLabel}>אירועים השבוע</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statEmoji}>
              {lastMood ? MOOD_EMOJIS[lastMood - 1] : '—'}
            </Text>
            <Text style={styles.statLabel}>מצב רוח אחרון</Text>
          </Card>
        </View>

        {/* Unread Insights Banner */}
        {unreadInsights > 0 && (
          <TouchableOpacity
            style={styles.insightBanner}
            onPress={() =>
              navigation.navigate('Main' as any, { screen: 'Insights' } as any)
            }
          >
            <Ionicons name="bulb" size={20} color={theme.colors.warning} />
            <Text style={styles.insightBannerText}>
              יש לך {unreadInsights} תובנות חדשות!
            </Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        )}

        {/* Emergency Button */}
        <View style={styles.emergencySection}>
          <EmergencyButton
            onPress={() => navigation.navigate('EventLog', { fromEmergency: true })}
          />
        </View>

        {/* Breathing Exercise */}
        <Button
          title="🧘 תרגיל נשימה"
          onPress={() => navigation.navigate('Breathing', {})}
          variant="outline"
          size="lg"
          style={styles.breathingButton}
        />

        {/* Daily Check-in Reminder */}
        {!hasCheckinToday && (
          <Card style={styles.checkinReminder}>
            <View style={styles.checkinContent}>
              <Text style={styles.checkinTitle}>📋 צ'ק-אין יומי</Text>
              <Text style={styles.checkinSubtitle}>
                עדיין לא עשית צ'ק-אין היום. זה לוקח 30 שניות!
              </Text>
              <Button
                title="התחל צ'ק-אין"
                onPress={() =>
                  navigation.navigate('Main' as any, { screen: 'Home' } as any)
                }
                variant="secondary"
                size="sm"
                style={styles.checkinButton}
              />
            </View>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  greeting: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'right',
  },
  subGreeting: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    textAlign: 'right',
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  statNumber: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  statEmoji: {
    fontSize: 32,
  },
  statLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  insightBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.warning + '20',
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  insightBannerText: {
    flex: 1,
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'right',
  },
  emergencySection: {
    alignItems: 'center',
    marginVertical: theme.spacing.md,
  },
  breathingButton: {
    marginBottom: theme.spacing.lg,
  },
  checkinReminder: {
    borderWidth: 1,
    borderColor: theme.colors.secondary + '30',
    borderStyle: 'dashed',
  },
  checkinContent: {
    alignItems: 'center',
  },
  checkinTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  checkinSubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  checkinButton: {
    alignSelf: 'center',
  },
});
