import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAuthContext } from '../context/AuthContext';
import { createCheckin } from '../api/checkins';
import { CheckinFormData } from '../types';
import { MoodSelector } from '../components/checkin/MoodSelector';
import { CustomSlider } from '../components/common/Slider';
import { ChipSelector } from '../components/common/ChipSelector';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { theme } from '../theme';
import { ACTIVITY_OPTIONS } from '../utils/constants';

export const CheckinScreen: React.FC = () => {
  const { user } = useAuthContext();
  const hour = new Date().getHours();
  const isMorning = hour < 14;

  const [mood, setMood] = useState(3);
  const [energyLevel, setEnergyLevel] = useState(3);
  const [sleepQuality, setSleepQuality] = useState(3);
  const [sleepHours, setSleepHours] = useState(7);
  const [stressLevel, setStressLevel] = useState(3);
  const [activity, setActivity] = useState('none');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!user?.id) return;

    setLoading(true);
    try {
      const formData: CheckinFormData = {
        checkin_type: isMorning ? 'morning' : 'evening',
        mood,
        energy_level: energyLevel,
        stress_level: stressLevel,
        physical_activity: activity,
        notes: notes || '',
        ...(isMorning && { sleep_quality: sleepQuality, sleep_hours: sleepHours }),
      };

      await createCheckin(user.id, formData);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSubmitted(true);
    } catch (err: any) {
      if (err.message?.includes('unique') || err.code === '23505') {
        Alert.alert('כבר עשית צ\'ק-אין', 'כבר דיווחת צ\'ק-אין היום לתקופה זו.');
      } else {
        Alert.alert('שגיאה', err.message || 'אירעה שגיאה');
      }
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContainer}>
          <Text style={styles.successEmoji}>✅</Text>
          <Text style={styles.successTitle}>צ'ק-אין נשמר!</Text>
          <Text style={styles.successSubtitle}>תודה שדיווחת. המשך יום נפלא!</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>
            {isMorning ? '☀️ צ\'ק-אין בוקר' : '🌙 צ\'ק-אין ערב'}
          </Text>
          <Text style={styles.subtitle}>
            איך אתה מרגיש? (30 שניות)
          </Text>

          <Card style={styles.card}>
            <MoodSelector value={mood} onChange={setMood} />
          </Card>

          <Card style={styles.card}>
            <CustomSlider
              value={energyLevel}
              onValueChange={setEnergyLevel}
              min={1}
              max={5}
              label="רמת אנרגיה"
            />
          </Card>

          {isMorning && (
            <>
              <Card style={styles.card}>
                <CustomSlider
                  value={sleepQuality}
                  onValueChange={setSleepQuality}
                  min={1}
                  max={5}
                  label="איכות שינה"
                />
              </Card>

              <Card style={styles.card}>
                <CustomSlider
                  value={sleepHours}
                  onValueChange={setSleepHours}
                  min={0}
                  max={12}
                  step={0.5}
                  label="שעות שינה"
                />
              </Card>
            </>
          )}

          <Card style={styles.card}>
            <CustomSlider
              value={stressLevel}
              onValueChange={setStressLevel}
              min={1}
              max={5}
              label="רמת מתח"
            />
          </Card>

          <Card style={styles.card}>
            <ChipSelector
              label="פעילות גופנית"
              items={ACTIVITY_OPTIONS.map((a) => ({
                key: a.key,
                label: a.label_he,
                icon: a.icon,
              }))}
              selected={[activity]}
              onToggle={(key) => setActivity(key)}
              multiSelect={false}
            />
          </Card>

          <Card style={styles.card}>
            <Text style={styles.notesLabel}>הערות</Text>
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="משהו נוסף?..."
              multiline
              textAlign="right"
            />
          </Card>

          <Button
            title="שמור צ'ק-אין"
            onPress={handleSubmit}
            loading={loading}
            size="lg"
            variant="secondary"
            style={styles.submitButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: { flex: 1 },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  card: {
    marginBottom: theme.spacing.md,
  },
  notesLabel: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    textAlign: 'right',
  },
  notesInput: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    minHeight: 60,
    color: theme.colors.text,
  },
  submitButton: {
    marginTop: theme.spacing.md,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  successEmoji: {
    fontSize: 64,
    marginBottom: theme.spacing.md,
  },
  successTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  successSubtitle: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.textSecondary,
  },
});
