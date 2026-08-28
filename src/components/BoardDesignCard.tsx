import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';
import { BoardDesign } from '../game-logic/types';
import { Theme } from '../theme';

interface BoardDesignCardProps {
  design: BoardDesign;
  isUnlocked: boolean;
  isEquipped: boolean;
  onEquip: (id: string) => void;
  onPreview: (id: string) => void;
  isPreviewing: boolean;
}

const RARITY_COLORS = {
  Common: '#9E9E9E',
  Rare: '#2196F3',
  Epic: '#9C27B0',
  Legendary: '#FFD700',
};

// Mini board preview – draws a 3x3 subset of lines for visual effect
const MiniBoardPreview = ({ design }: { design: BoardDesign }) => {
  const size = 72;
  const pad = 10;
  const cell = (size - pad * 2) / 2;

  const points = [
    [pad, pad],
    [pad + cell, pad],
    [pad + cell * 2, pad],
    [pad, pad + cell],
    [pad + cell, pad + cell],
    [pad + cell * 2, pad + cell],
    [pad, pad + cell * 2],
    [pad + cell, pad + cell * 2],
    [pad + cell * 2, pad + cell * 2],
  ];

  const lines: [number, number, number, number][] = [
    [0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8],
    [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8],
    [0, 4], [4, 8], [2, 4], [4, 6],
  ].map(([a, b]) => [points[a][0], points[a][1], points[b][0], points[b][1]]);

  return (
    <View style={[styles.miniBoardContainer, { backgroundColor: design.boardColor }]}>
      <Svg width={size} height={size}>
        {lines.map(([x1, y1, x2, y2], i) => (
          <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={design.lineColor} strokeWidth={1.5} />
        ))}
        {points.map(([cx, cy], i) => (
          <Circle key={i} cx={cx} cy={cy} r={3} fill={design.dotColor} />
        ))}
      </Svg>
    </View>
  );
};

export const BoardDesignCard: React.FC<BoardDesignCardProps> = ({
  design,
  isUnlocked,
  isEquipped,
  onEquip,
  onPreview,
  isPreviewing,
}) => {
  return (
    <View style={[styles.container, !isUnlocked && styles.lockedContainer]}>
      <TouchableOpacity onPress={() => onPreview(design.id)} activeOpacity={0.85}>
        <View style={[styles.previewContainer, isPreviewing && styles.previewContainerActive]}>
          <MiniBoardPreview design={design} />
          <View style={[styles.rarityBadge, { backgroundColor: RARITY_COLORS[design.rarity] }]}>
            <Text style={styles.rarityText}>{design.rarity}</Text>
          </View>
          {!isUnlocked && (
            <View style={styles.lockOverlay}>
              <Text style={styles.lockIcon}>🔒</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={1}>{design.name}</Text>
        <Text style={styles.description} numberOfLines={2}>{design.description}</Text>
        {!isUnlocked && design.unlockRequirement ? (
          <Text style={styles.unlockText}>🔒 {design.unlockRequirement}</Text>
        ) : null}
      </View>

      <TouchableOpacity
        style={[
          styles.equipButton,
          !isUnlocked && styles.equipButtonLocked,
          isEquipped && styles.equipButtonActive,
          isPreviewing && !isEquipped && styles.equipButtonPreviewing,
        ]}
        onPress={() => isUnlocked && onEquip(design.id)}
        disabled={!isUnlocked || isEquipped}
      >
        <Text style={[styles.equipButtonText, isEquipped && styles.equipButtonTextActive]}>
          {!isUnlocked ? 'Locked' : isEquipped ? '✓ Equipped' : 'Equip'}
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
    padding: 12,
    marginBottom: 14,
    width: '48%',
  },
  lockedContainer: {
    opacity: 0.72,
  },
  previewContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 90,
    borderRadius: 10,
    marginBottom: 10,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  previewContainerActive: {
    borderColor: Theme.colors.accent,
  },
  miniBoardContainer: {
    borderRadius: 8,
    padding: 2,
  },
  rarityBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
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
  lockOverlay: {
    position: 'absolute',
    bottom: 6,
    left: 6,
  },
  lockIcon: {
    fontSize: 14,
  },
  infoContainer: {
    marginBottom: 10,
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
    marginBottom: 3,
  },
  description: {
    fontSize: Theme.typography.typeScale.caption.fontSize - 1,
    color: Theme.colors.textSecondary,
    marginBottom: 6,
    lineHeight: 14,
  },
  unlockText: {
    fontSize: Theme.typography.typeScale.caption.fontSize - 1,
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
  equipButtonPreviewing: {
    backgroundColor: 'rgba(216,98,43,0.25)',
    borderWidth: 1,
    borderColor: Theme.colors.accent,
  },
  equipButtonText: {
    color: Theme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  equipButtonTextActive: {
    color: Theme.colors.background,
    fontWeight: 'bold',
  },
});
