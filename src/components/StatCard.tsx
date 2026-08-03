import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Theme } from '../theme';

interface StatCardProps {
  label: string;
  value: string | number;
  highlight?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, highlight }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.value}>{value}</Text>
      <Text style={[styles.label, highlight && styles.highlightLabel]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: Theme.cards.borderWidth,
    borderRadius: Theme.cards.borderRadius,
    padding: Theme.cards.padding,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginHorizontal: 4,
    marginBottom: 8,
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
    marginBottom: 4,
  },
  label: {
    fontSize: Theme.typography.typeScale.caption.fontSize,
    color: Theme.colors.textSecondary,
    textAlign: 'center',
  },
  highlightLabel: {
    color: Theme.colors.accent,
    fontWeight: '600',
  }
});
