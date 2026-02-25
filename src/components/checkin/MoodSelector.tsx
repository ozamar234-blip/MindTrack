import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { theme } from '../../theme';
import { MOOD_EMOJIS, MOOD_LABELS_HE } from '../../utils/constants';

interface MoodSelectorProps {
  value: number;
  onChange: (value: number) => void;
}

export const MoodSelector: React.FC<MoodSelectorProps> = ({ value, onChange }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>מצב רוח</Text>
      <View style={styles.row}>
        {MOOD_EMOJIS.map((emoji, index) => {
          const moodValue = index + 1;
          const isSelected = value === moodValue;
          return (
            <TouchableOpacity
              key={moodValue}
              style={[styles.emojiButton, isSelected && styles.emojiSelected]}
              onPress={() => onChange(moodValue)}
              activeOpacity={0.7}
            >
              <Text style={[styles.emoji, isSelected && styles.emojiSelectedText]}>
                {emoji}
              </Text>
              <Text style={[styles.emojiLabel, isSelected && styles.emojiLabelSelected]}>
                {MOOD_LABELS_HE[index]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    textAlign: 'right',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  emojiButton: {
    alignItems: 'center',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    flex: 1,
    marginHorizontal: 2,
  },
  emojiSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  emoji: {
    fontSize: 28,
    marginBottom: 2,
  },
  emojiSelectedText: {
    fontSize: 32,
  },
  emojiLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  emojiLabelSelected: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
});
