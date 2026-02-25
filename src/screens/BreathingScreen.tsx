import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { RootStackParamList } from '../types';
import { useAuthContext } from '../context/AuthContext';
import { supabase } from '../api/supabase';
import { BreathingCircle } from '../components/breathing/BreathingCircle';
import { Button } from '../components/common/Button';
import { theme } from '../theme';

type NavProp = NativeStackNavigationProp<RootStackParamList>;
type RoutePropType = RouteProp<RootStackParamList, 'Breathing'>;

const BOX_PATTERN = [4, 4, 4, 4]; // inhale, hold, exhale, hold
const PHASES: ('inhale' | 'hold1' | 'exhale' | 'hold2')[] = ['inhale', 'hold1', 'exhale', 'hold2'];
const DEFAULT_ROUNDS = 4;

export const BreathingScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RoutePropType>();
  const { user } = useAuthContext();

  const [isActive, setIsActive] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [phaseTimer, setPhaseTimer] = useState(BOX_PATTERN[0]);
  const [round, setRound] = useState(1);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  const cleanup = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  const start = () => {
    setIsActive(true);
    setIsComplete(false);
    setCurrentPhase(0);
    setPhaseTimer(BOX_PATTERN[0]);
    setRound(1);
    setTotalSeconds(0);
    startTimeRef.current = Date.now();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const stop = () => {
    cleanup();
    setIsActive(false);
    if (totalSeconds > 5) {
      saveSession(false);
    }
  };

  const saveSession = async (completed: boolean) => {
    if (!user?.id) return;
    try {
      const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
      await supabase.from('breathing_sessions').insert({
        user_id: user.id,
        exercise_type: 'box_breathing',
        duration_seconds: duration,
        completed,
        related_event_id: route.params?.eventId || null,
      });
    } catch (err) {
      console.error('Failed to save breathing session:', err);
    }
  };

  useEffect(() => {
    if (!isActive) return;

    intervalRef.current = setInterval(() => {
      setTotalSeconds((prev) => prev + 1);
      setPhaseTimer((prev) => {
        if (prev <= 1) {
          // Move to next phase
          setCurrentPhase((prevPhase) => {
            const nextPhase = (prevPhase + 1) % 4;
            if (nextPhase === 0) {
              // New round
              setRound((prevRound) => {
                if (prevRound >= DEFAULT_ROUNDS) {
                  // Done!
                  cleanup();
                  setIsActive(false);
                  setIsComplete(true);
                  saveSession(true);
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  return prevRound;
                }
                return prevRound + 1;
              });
            }
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            return BOX_PATTERN[nextPhase];
          });
          return BOX_PATTERN[(currentPhase + 1) % 4];
        }
        return prev - 1;
      });
    }, 1000);

    return cleanup;
  }, [isActive, currentPhase]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>תרגיל נשימה</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        {!isActive && !isComplete && (
          <>
            <Text style={styles.introTitle}>Box Breathing</Text>
            <Text style={styles.introText}>
              4-4-4-4: שאיפה, עצירה, נשיפה, עצירה{'\n'}
              {DEFAULT_ROUNDS} סבבים • ~{DEFAULT_ROUNDS * 16} שניות
            </Text>
          </>
        )}

        {isComplete && (
          <View style={styles.completeSection}>
            <Text style={styles.completeEmoji}>🧘</Text>
            <Text style={styles.completeTitle}>כל הכבוד!</Text>
            <Text style={styles.completeTime}>{formatTime(totalSeconds)}</Text>
            <Text style={styles.completeSubtitle}>השלמת את תרגיל הנשימה</Text>
          </View>
        )}

        {/* Circle */}
        <View style={styles.circleSection}>
          <BreathingCircle
            isActive={isActive}
            phase={PHASES[currentPhase]}
            phaseSeconds={phaseTimer}
          />
        </View>

        {isActive && (
          <View style={styles.infoRow}>
            <Text style={styles.infoText}>
              סבב {round}/{DEFAULT_ROUNDS}
            </Text>
            <Text style={styles.infoText}>{formatTime(totalSeconds)}</Text>
          </View>
        )}
      </View>

      {/* Bottom */}
      <View style={styles.footer}>
        {!isActive && !isComplete && (
          <Button title="התחל" onPress={start} size="lg" style={styles.actionButton} />
        )}
        {isActive && (
          <Button
            title="עצור"
            onPress={stop}
            size="lg"
            variant="outline"
            style={styles.actionButton}
          />
        )}
        {isComplete && (
          <View style={styles.completeActions}>
            {route.params?.afterEvent && (
              <Button
                title="חזרה הביתה"
                onPress={() => navigation.goBack()}
                size="lg"
                style={styles.actionButton}
              />
            )}
            <Button
              title="בצע שנית"
              onPress={start}
              size="lg"
              variant="outline"
              style={styles.actionButton}
            />
            <Button
              title="סיום"
              onPress={() => navigation.goBack()}
              size="lg"
              variant="ghost"
            />
          </View>
        )}
      </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  closeButton: {
    padding: theme.spacing.sm,
  },
  headerTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '600',
    color: theme.colors.text,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  introTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  introText: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: theme.spacing.lg,
  },
  circleSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: theme.spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '60%',
    marginTop: theme.spacing.md,
  },
  infoText: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  completeSection: {
    alignItems: 'center',
  },
  completeEmoji: {
    fontSize: 48,
    marginBottom: theme.spacing.sm,
  },
  completeTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.accent,
  },
  completeTime: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: '800',
    color: theme.colors.text,
    marginVertical: theme.spacing.sm,
  },
  completeSubtitle: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.textSecondary,
  },
  footer: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  actionButton: {
    width: '100%',
    marginBottom: theme.spacing.sm,
  },
  completeActions: {
    width: '100%',
    alignItems: 'center',
  },
});
