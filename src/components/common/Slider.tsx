import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../theme';

interface SliderProps {
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label?: string;
  showValue?: boolean;
  colorFn?: (value: number) => string;
}

export const CustomSlider: React.FC<SliderProps> = ({
  value,
  onValueChange,
  min,
  max,
  step = 1,
  label,
  showValue = true,
  colorFn,
}) => {
  const steps = [];
  for (let i = min; i <= max; i += step) {
    steps.push(i);
  }

  const progress = (value - min) / (max - min);
  const activeColor = colorFn ? colorFn(value) : theme.colors.primary;

  return (
    <View style={styles.container}>
      {label && (
        <View style={styles.header}>
          <Text style={styles.label}>{label}</Text>
          {showValue && (
            <Text style={[styles.valueText, { color: activeColor }]}>{value}</Text>
          )}
        </View>
      )}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: activeColor }]} />
      </View>
      <View style={styles.stepsRow}>
        {steps.map((s) => (
          <TouchableOpacity
            key={s}
            onPress={() => onValueChange(s)}
            style={styles.stepTouchable}
          >
            <View
              style={[
                styles.stepDot,
                s <= value
                  ? { backgroundColor: activeColor }
                  : { backgroundColor: theme.colors.border },
              ]}
            />
            {(s === min || s === max || s === value) && (
              <Text style={styles.stepLabel}>{s}</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  label: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
  },
  valueText: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
  },
  track: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  stepsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.xs,
  },
  stepTouchable: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: 2,
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  stepLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
});
