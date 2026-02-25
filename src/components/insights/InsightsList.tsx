import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { AIInsight } from '../../types';
import { InsightCard } from './InsightCard';
import { theme } from '../../theme';

interface InsightsListProps {
  insights: AIInsight[];
  onDismiss: (id: string) => void;
  onPress: (id: string) => void;
}

export const InsightsList: React.FC<InsightsListProps> = ({ insights, onDismiss, onPress }) => {
  if (insights.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>אין תובנות להצגה</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={insights}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <InsightCard insight={item} onDismiss={onDismiss} onPress={onPress} />
      )}
      contentContainerStyle={styles.list}
    />
  );
};

const styles = StyleSheet.create({
  list: {
    padding: theme.spacing.md,
  },
  empty: {
    padding: theme.spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
  },
});
