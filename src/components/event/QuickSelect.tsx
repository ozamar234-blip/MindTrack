import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { theme } from '../../theme';

interface QuickSelectItem {
  key: string;
  label: string;
  icon: string;
}

interface QuickSelectProps {
  items: QuickSelectItem[];
  selected: string | null;
  onSelect: (key: string) => void;
  label?: string;
  columns?: number;
}

export const QuickSelect: React.FC<QuickSelectProps> = ({
  items,
  selected,
  onSelect,
  label,
  columns = 3,
}) => {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.grid, { gap: theme.spacing.md }]}>
        {items.map((item) => {
          const isSelected = selected === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.item,
                { width: `${100 / columns - 3}%` as any },
                isSelected && styles.itemSelected,
              ]}
              onPress={() => onSelect(item.key)}
              activeOpacity={0.7}
            >
              <Text style={styles.icon}>{item.icon}</Text>
              <Text style={[styles.itemText, isSelected && styles.itemTextSelected]}>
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
    textAlign: 'right',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  item: {
    aspectRatio: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.sm,
    minWidth: 90,
    maxWidth: 120,
  },
  itemSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  icon: {
    fontSize: 28,
    marginBottom: theme.spacing.xs,
  },
  itemText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  itemTextSelected: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
});
