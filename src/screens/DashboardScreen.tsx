import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  RefreshControl,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useAuthContext } from '../context/AuthContext';
import { getEventsByDateRange } from '../api/events';
import { HealthEvent } from '../types';
import { Card } from '../components/common/Card';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { theme } from '../theme';

const screenWidth = Dimensions.get('window').width;
const PERIODS = [
  { key: 'week', label: 'שבוע', days: 7 },
  { key: 'month', label: 'חודש', days: 30 },
  { key: '3months', label: '3 חודשים', days: 90 },
] as const;

const DAY_NAMES = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

export const DashboardScreen: React.FC = () => {
  const { user } = useAuthContext();
  const [events, setEvents] = useState<HealthEvent[]>([]);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>(PERIODS[1]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - period.days);
      const data = await getEventsByDateRange(
        user.id,
        startDate.toISOString(),
        new Date().toISOString()
      );
      setEvents(data);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.id, period]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  // Computed stats
  const stats = useMemo(() => {
    const avgIntensity =
      events.length > 0
        ? (events.reduce((s, e) => s + e.intensity, 0) / events.length).toFixed(1)
        : '—';
    const daysSinceLast =
      events.length > 0
        ? Math.floor(
            (Date.now() - new Date(events[0].started_at).getTime()) / 86400000
          )
        : null;
    return { total: events.length, avgIntensity, daysSinceLast };
  }, [events]);

  // Line chart data - events per day (last 7 entries)
  const lineData = useMemo(() => {
    const dayMap: Record<string, number> = {};
    const now = new Date();
    const daysToShow = Math.min(period.days, 7);
    for (let i = daysToShow - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dayMap[key] = 0;
    }
    events.forEach((e) => {
      const key = e.started_at.split('T')[0];
      if (dayMap[key] !== undefined) dayMap[key]++;
    });
    const labels = Object.keys(dayMap).map((d) => d.slice(5)); // MM-DD
    const data = Object.values(dayMap);
    return { labels, data };
  }, [events, period]);

  // Bar chart - events by day of week
  const barData = useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0, 0];
    events.forEach((e) => {
      counts[e.day_of_week]++;
    });
    return { labels: DAY_NAMES, data: counts };
  }, [events]);

  const chartConfig = {
    backgroundGradientFrom: theme.colors.surface,
    backgroundGradientTo: theme.colors.surface,
    decimalCount: 0,
    color: (opacity = 1) => `rgba(74, 144, 217, ${opacity})`,
    labelColor: () => theme.colors.textSecondary,
    style: { borderRadius: 16 },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: theme.colors.primary,
    },
  };

  if (loading) return <LoadingScreen message="טוען סטטיסטיקות..." />;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>סטטיסטיקות</Text>

        {/* Period selector */}
        <View style={styles.periodRow}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p.key}
              style={[styles.periodChip, period.key === p.key && styles.periodChipActive]}
              onPress={() => setPeriod(p)}
            >
              <Text
                style={[
                  styles.periodText,
                  period.key === p.key && styles.periodTextActive,
                ]}
              >
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats cards */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={styles.statLabel}>סה"כ אירועים</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statNum}>{stats.avgIntensity}</Text>
            <Text style={styles.statLabel}>עוצמה ממוצעת</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statNum}>
              {stats.daysSinceLast !== null ? stats.daysSinceLast : '—'}
            </Text>
            <Text style={styles.statLabel}>ימים מאז אחרון</Text>
          </Card>
        </View>

        {/* Line chart */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>תדירות אירועים</Text>
          {lineData.data.length > 0 && (
            <LineChart
              data={{
                labels: lineData.labels,
                datasets: [{ data: lineData.data.length > 0 ? lineData.data : [0] }],
              }}
              width={screenWidth - theme.spacing.lg * 2 - theme.spacing.md * 2}
              height={200}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          )}
        </Card>

        {/* Bar chart - day of week */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>פיזור לפי ימים בשבוע</Text>
          {barData.data.some((d) => d > 0) && (
            <BarChart
              data={{
                labels: barData.labels,
                datasets: [{ data: barData.data }],
              }}
              width={screenWidth - theme.spacing.lg * 2 - theme.spacing.md * 2}
              height={200}
              chartConfig={chartConfig}
              style={styles.chart}
              yAxisLabel=""
              yAxisSuffix=""
            />
          )}
          {!barData.data.some((d) => d > 0) && (
            <Text style={styles.noDataText}>אין מספיק נתונים להצגה</Text>
          )}
        </Card>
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
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'right',
    marginBottom: theme.spacing.md,
  },
  periodRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  periodChip: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  periodChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  periodText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  periodTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  statNum: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  chartCard: {
    marginBottom: theme.spacing.md,
  },
  chartTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'right',
    marginBottom: theme.spacing.md,
  },
  chart: {
    borderRadius: theme.borderRadius.md,
    marginLeft: -theme.spacing.sm,
  },
  noDataText: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
    paddingVertical: theme.spacing.xl,
  },
});
