import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PieceDesign } from '../game-logic/types';
import { Theme } from '../theme';

interface PieceDesignCardProps {
  design: PieceDesign;
  isUnlocked: boolean;
  isEquipped: boolean;
  onEquip: (id: string) => void;
  onPreview?: (id: string) => void;
}

const RARITY_COLORS = {
  Common: '#9E9E9E',
  Rare: '#2196F3',
  Epic: '#9C27B0',
  Legendary: '#FFD700'
};

export const PieceDesignCard: React.FC<PieceDesignCardProps> = ({ 
  design, 
  isUnlocked, 
  isEquipped, 
  onEquip,
  onPreview,
}) => {
  return (
    <View style={[styles.container, !isUnlocked && styles.lockedContainer]}>
      <TouchableOpacity onPress={() => onPreview?.(design.id)} activeOpacity={0.85}>
        <View style={styles.previewContainer}>
        {design.gradient ? (
          <LinearGradient
            colors={design.gradient}
            style={styles.previewPiece}
          >
            <Text style={styles.emoji}>{design.emoji || ''}</Text>
          </LinearGradient>
        ) : (
          <View style={[styles.previewPiece, { backgroundColor: design.color }]}>
            <Text style={styles.emoji}>{design.emoji || ''}</Text>
          </View>
        )}
        
        <View style={[styles.rarityBadge, { backgroundColor: RARITY_COLORS[design.rarity] }]}>
          <Text style={styles.rarityText}>{design.rarity}</Text>
        </View>
        </View>
      </TouchableOpacity>
      
      <View style={styles.infoContainer}>
        <Text style={styles.title}>{design.name}</Text>
        <Text style={styles.description}>{design.description}</Text>
        
        {!isUnlocked && design.unlockRequirement ? (
          <Text style={styles.unlockText}>🔒 {design.unlockRequirement}</Text>
        ) : null}
      </View>
      
      <TouchableOpacity 
        style={[
          styles.equipButton, 
          !isUnlocked && styles.equipButtonLocked,
          isEquipped && styles.equipButtonActive
        ]}
        onPress={() => isUnlocked && onEquip(design.id)}
        disabled={!isUnlocked || isEquipped}
      >
        <Text style={[
          styles.equipButtonText,
          isEquipped && styles.equipButtonTextActive
        ]}>
          {!isUnlocked ? 'Locked' : isEquipped ? 'Equipped' : 'Equip'}
        </Text>
      </TouchableOpacity>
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
    marginBottom: 16,
    width: '48%',
  },
  lockedContainer: {
    opacity: 0.7,
  },
  previewContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 100,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
    marginBottom: 12,
    position: 'relative',
  },
  previewPiece: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  emoji: {
    fontSize: 32,
  },
  rarityBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  rarityText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFF',
    textTransform: 'uppercase',
  },
  infoContainer: {
    flex: 1,
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
    marginBottom: 4,
  },
  description: {
    fontSize: Theme.typography.typeScale.caption.fontSize,
    color: Theme.colors.textSecondary,
    marginBottom: 8,
  },
  unlockText: {
    fontSize: Theme.typography.typeScale.caption.fontSize,
    color: Theme.colors.accent,
    fontWeight: '600',
  },
  equipButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  equipButtonLocked: {
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  equipButtonActive: {
    backgroundColor: Theme.colors.accent,
  },
  equipButtonText: {
    color: Theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  equipButtonTextActive: {
    color: Theme.colors.background,
  }
});
