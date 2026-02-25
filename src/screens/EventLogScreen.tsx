import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList, EventFormData, SymptomOption, FoodOption } from '../types';
import { useAuthContext } from '../context/AuthContext';
import { createEvent } from '../api/events';
import { supabase } from '../api/supabase';
import { CustomSlider } from '../components/common/Slider';
import { ChipSelector } from '../components/common/ChipSelector';
import { QuickSelect } from '../components/event/QuickSelect';
import { Button } from '../components/common/Button';
import { theme } from '../theme';
import { LOCATION_OPTIONS } from '../utils/constants';
import { getIntensityColor } from '../utils/helpers';

type NavProp = NativeStackNavigationProp<RootStackParamList>;
type RoutePropType = RouteProp<RootStackParamList, 'EventLog'>;

const TOTAL_STEPS = 7;

export const EventLogScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RoutePropType>();
  const { user, profile } = useAuthContext();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [symptoms, setSymptoms] = useState<SymptomOption[]>([]);
  const [foodOptions, setFoodOptions] = useState<FoodOption[]>([]);

  // Form data
  const [intensity, setIntensity] = useState(5);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedFoods, setSelectedFoods] = useState<string[]>([]);
  const [foodNotes, setFoodNotes] = useState('');
  const [locationType, setLocationType] = useState<string>('home');
  const [sleepHours, setSleepHours] = useState(7);
  const [stressLevel, setStressLevel] = useState(5);
  const [notes, setNotes] = useState('');

  // Load symptoms and food options
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const { data: symptomData } = await supabase
          .from('symptom_options')
          .select('*')
          .eq('is_active', true)
          .order('sort_order');
        if (symptomData) setSymptoms(symptomData);

        const { data: foodData } = await supabase
          .from('food_options')
          .select('*')
          .eq('is_active', true)
          .order('sort_order');
        if (foodData) setFoodOptions(foodData);
      } catch (err) {
        console.error('Failed to load options:', err);
      }
    };
    loadOptions();
  }, []);

  const handleNext = () => {
    if (step < TOTAL_STEPS) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleSave = async () => {
    if (!user?.id) return;

    setLoading(true);
    try {
      const formData: EventFormData = {
        event_type: profile?.primary_condition || 'general',
        intensity,
        pre_symptoms: selectedSymptoms,
        recent_food: selectedFoods,
        food_notes: foodNotes,
        location_type: locationType,
        sleep_hours: sleepHours,
        stress_level: stressLevel,
        notes,
      };

      const event = await createEvent(user.id, formData);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      Alert.alert(
        'נשמר בהצלחה! ✅',
        'האירוע תועד. רוצה לעשות תרגיל נשימה?',
        [
          { text: 'לא, תודה', onPress: () => navigation.goBack() },
          {
            text: 'כן, תרגיל נשימה',
            onPress: () => {
              navigation.goBack();
              navigation.navigate('Breathing', { afterEvent: true, eventId: event.id });
            },
          },
        ]
      );
    } catch (err: any) {
      Alert.alert('שגיאה', err.message || 'לא הצלחנו לשמור את האירוע');
    } finally {
      setLoading(false);
    }
  };

  const toggleSymptom = (key: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(key) ? prev.filter((s) => s !== key) : [...prev, key]
    );
  };

  const toggleFood = (key: string) => {
    setSelectedFoods((prev) =>
      prev.includes(key) ? prev.filter((f) => f !== key) : [...prev, key]
    );
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>מה עוצמת האירוע?</Text>
            <Text style={styles.stepSubtitle}>1 = קל מאוד, 10 = חמור מאוד</Text>
            <View style={styles.intensityDisplay}>
              <Text style={[styles.intensityValue, { color: getIntensityColor(intensity) }]}>
                {intensity}
              </Text>
            </View>
            <CustomSlider
              value={intensity}
              onValueChange={setIntensity}
              min={1}
              max={10}
              showValue={false}
              colorFn={getIntensityColor}
            />
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>מה הרגשת לפני?</Text>
            <Text style={styles.stepSubtitle}>בחר את כל מה שרלוונטי</Text>
            <ScrollView style={styles.chipScroll} showsVerticalScrollIndicator={false}>
              <ChipSelector
                items={symptoms.map((s) => ({
                  key: s.name_he,
                  label: s.name_he,
                  icon: s.icon,
                }))}
                selected={selectedSymptoms}
                onToggle={toggleSymptom}
              />
            </ScrollView>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>מה אכלת לאחרונה?</Text>
            <Text style={styles.stepSubtitle}>בחר פריטים או הוסף הערה</Text>
            <ScrollView style={styles.chipScroll} showsVerticalScrollIndicator={false}>
              <ChipSelector
                items={foodOptions.map((f) => ({
                  key: f.name_he,
                  label: f.name_he,
                  icon: f.icon,
                }))}
                selected={selectedFoods}
                onToggle={toggleFood}
              />
              <TextInput
                style={styles.notesInput}
                value={foodNotes}
                onChangeText={setFoodNotes}
                placeholder="הערות נוספות על אוכל..."
                multiline
                textAlign="right"
              />
            </ScrollView>
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>איפה היית?</Text>
            <QuickSelect
              items={LOCATION_OPTIONS.map((l) => ({
                key: l.key,
                label: l.label_he,
                icon: l.icon,
              }))}
              selected={locationType}
              onSelect={setLocationType}
              columns={3}
            />
          </View>
        );

      case 5:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>כמה שעות ישנת הלילה?</Text>
            <View style={styles.sleepDisplay}>
              <Text style={styles.sleepValue}>{sleepHours}</Text>
              <Text style={styles.sleepUnit}>שעות</Text>
            </View>
            <CustomSlider
              value={sleepHours}
              onValueChange={setSleepHours}
              min={0}
              max={12}
              step={0.5}
              showValue={false}
            />
          </View>
        );

      case 6:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>מה רמת המתח הכללית שלך?</Text>
            <Text style={styles.stepSubtitle}>1 = רגוע מאוד, 10 = לחוץ מאוד</Text>
            <View style={styles.intensityDisplay}>
              <Text style={[styles.intensityValue, { color: getIntensityColor(stressLevel) }]}>
                {stressLevel}
              </Text>
            </View>
            <CustomSlider
              value={stressLevel}
              onValueChange={setStressLevel}
              min={1}
              max={10}
              showValue={false}
              colorFn={getIntensityColor}
            />
          </View>
        );

      case 7:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>הערות נוספות</Text>
            <Text style={styles.stepSubtitle}>אופציונלי – כל מה שחשוב לך לציין</Text>
            <TextInput
              style={styles.bigNotesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="מה עוד חשוב לציין?..."
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              textAlign="right"
            />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="chevron-forward" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>דיווח אירוע</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${(step / TOTAL_STEPS) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {step} / {TOTAL_STEPS}
          </Text>
        </View>

        {/* Step content */}
        <View style={styles.content}>{renderStep()}</View>

        {/* Bottom buttons */}
        <View style={styles.footer}>
          {step < TOTAL_STEPS ? (
            <Button title="הבא" onPress={handleNext} size="lg" style={styles.nextButton} />
          ) : (
            <Button
              title="שמור"
              onPress={handleSave}
              loading={loading}
              size="lg"
              variant="secondary"
              style={styles.nextButton}
            />
          )}
        </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  backButton: {
    padding: theme.spacing.sm,
  },
  closeButton: {
    padding: theme.spacing.sm,
  },
  headerTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '600',
    color: theme.colors.text,
  },
  progressContainer: {
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
  },
  stepContent: {
    flex: 1,
    paddingTop: theme.spacing.lg,
  },
  stepTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  stepSubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  intensityDisplay: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  intensityValue: {
    fontSize: 64,
    fontWeight: '800',
  },
  sleepDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  sleepValue: {
    fontSize: 64,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  sleepUnit: {
    fontSize: theme.fontSize.xl,
    color: theme.colors.textSecondary,
  },
  chipScroll: {
    flex: 1,
  },
  notesInput: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    marginTop: theme.spacing.md,
    minHeight: 60,
    color: theme.colors.text,
  },
  bigNotesInput: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    minHeight: 150,
    color: theme.colors.text,
  },
  footer: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  nextButton: {
    width: '100%',
  },
});
