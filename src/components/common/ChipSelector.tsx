import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { theme } from '../../theme';

interface ChipItem {
  key: string;
  label: string;
  icon?: string;
}

interface ChipSelectorProps {
  items: ChipItem[];
  selected: string[];
  onToggle: (key: string) => void;
  label?: string;
  multiSelect?: boolean;
}

export const ChipSelector: React.FC<ChipSelectorProps> = ({
  items,
  selected,
  onToggle,
  label,
  multiSelect = true,
}) => {
  const handlePress = (key: string) => {
    onToggle(key);
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.chipsContainer}>
        {items.map((item) => {
          const isSelected = selected.includes(item.key);
          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => handlePress(item.key)}
              activeOpacity={0.7}
            >
              {item.icon && <Text style={styles.chipIcon}>{item.icon}</Text>}
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {item.label}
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
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    gap: 4,
  },
  chipSelected: {
    backgroundColor: theme.colors.primary + '15',
    borderColor: theme.colors.primary,
  },
  chipIcon: {
    fontSize: 16,
  },
  chipText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  chipTextSelected: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
});
