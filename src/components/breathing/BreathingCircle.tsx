import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';
import { theme } from '../../theme';

interface BreathingCircleProps {
  isActive: boolean;
  phase: 'inhale' | 'hold1' | 'exhale' | 'hold2';
  phaseSeconds: number;
}

const PHASE_COLORS: Record<string, string> = {
  inhale: '#4A90D9',
  hold1: '#6C5CE7',
  exhale: '#00B894',
  hold2: '#FDCB6E',
};

const PHASE_TEXT: Record<string, string> = {
  inhale: 'שאפ/י...',
  hold1: 'החזק/י...',
  exhale: 'נשפ/י...',
  hold2: 'החזק/י...',
};

export const BreathingCircle: React.FC<BreathingCircleProps> = ({
  isActive,
  phase,
  phaseSeconds,
}) => {
  const scale = useSharedValue(0.6);
  const colorProgress = useSharedValue(0);

  useEffect(() => {
    if (!isActive) {
      scale.value = withTiming(0.6, { duration: 300 });
      return;
    }

    const duration = phaseSeconds * 1000;

    switch (phase) {
      case 'inhale':
        scale.value = withTiming(1, { duration, easing: Easing.inOut(Easing.ease) });
        break;
      case 'hold1':
        scale.value = withTiming(1, { duration: 100 });
        break;
      case 'exhale':
        scale.value = withTiming(0.6, { duration, easing: Easing.inOut(Easing.ease) });
        break;
      case 'hold2':
        scale.value = withTiming(0.6, { duration: 100 });
        break;
    }
  }, [phase, isActive, phaseSeconds]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const color = PHASE_COLORS[phase];

  return (
    <View style={styles.wrapper}>
      <Animated.View
        style={[
          styles.circle,
          { backgroundColor: color + '30', borderColor: color },
          animatedStyle,
        ]}
      >
        <Text style={[styles.phaseText, { color }]}>{PHASE_TEXT[phase]}</Text>
        <Text style={[styles.timer, { color }]}>{phaseSeconds}</Text>
      </Animated.View>
    </View>
  );
};

const CIRCLE_SIZE = 220;

const styles = StyleSheet.create({
  wrapper: {
    width: CIRCLE_SIZE * 1.3,
    height: CIRCLE_SIZE * 1.3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseText: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 4,
  },
  timer: {
    fontSize: 48,
    fontWeight: '800',
  },
});
