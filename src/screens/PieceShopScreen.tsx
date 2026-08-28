import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line } from 'react-native-svg';
import UserService from '../services/UserService';
import { PIECE_DESIGNS } from '../data/pieceDesigns';
import { BOARD_DESIGNS } from '../data/boardDesigns';
import { PieceDesignCard } from '../components/PieceDesignCard';
import { BoardDesignCard } from '../components/BoardDesignCard';
import { Theme } from '../theme';
import { BoardDesign, PieceDesign } from '../game-logic/types';

type Tab = 'TIGER' | 'GOAT' | 'BOARD';

interface ShopScreenProps {
  onBack: () => void;
}

// Preview board constants
const SCREEN_WIDTH = Dimensions.get('window').width;
const PREVIEW_SIZE = Math.min(SCREEN_WIDTH * 0.52, 220);
const PREVIEW_PAD = 18;
const PREVIEW_CELL = (PREVIEW_SIZE - PREVIEW_PAD * 2) / 4;
const PREVIEW_PIECE_R = PREVIEW_CELL * 0.3;

const px = (i: number) => PREVIEW_PAD + (i % 5) * PREVIEW_CELL;
const py = (i: number) => PREVIEW_PAD + Math.floor(i / 5) * PREVIEW_CELL;

// A static board snapshot for the preview: tigers at corners + a few goats
const PREVIEW_BOARD_TIGER_POS = [0, 4, 20, 24];
const PREVIEW_BOARD_GOAT_POS = [6, 8, 12, 16, 18];

// Simplified connections for the preview board
const PREVIEW_CONNECTIONS: [number, number][] = [];
for (let r = 0; r < 5; r++) {
  for (let c = 0; c < 5; c++) {
    const idx = r * 5 + c;
    if (c < 4) PREVIEW_CONNECTIONS.push([idx, idx + 1]);
    if (r < 4) PREVIEW_CONNECTIONS.push([idx, idx + 5]);
    if (r < 4 && c < 4 && (r + c) % 2 === 0) PREVIEW_CONNECTIONS.push([idx, idx + 6]);
    if (r < 4 && c > 0 && (r + c) % 2 === 1) PREVIEW_CONNECTIONS.push([idx, idx + 4]);
  }
}

interface LivePreviewProps {
  tigerDesign: PieceDesign | undefined;
  goatDesign: PieceDesign | undefined;
  boardDesign: BoardDesign | undefined;
}

const LivePreview: React.FC<LivePreviewProps> = ({ tigerDesign, goatDesign, boardDesign }) => {
  const boardColor = boardDesign?.boardColor ?? Theme.colors.boardBase;
  const lineColor = boardDesign?.lineColor ?? '#8B5E3C';
  const dotColor = boardDesign?.dotColor ?? '#8B5E3C';
  const accentColor = boardDesign?.accentColor ?? Theme.colors.accent;

  const tigerColor = tigerDesign?.color ?? Theme.colors.accentTiger[0];
  const goatColor = goatDesign?.color ?? Theme.colors.accentGoat;

  return (
    <View style={[styles.previewBoard, { backgroundColor: boardColor }]}>
      <Svg width={PREVIEW_SIZE} height={PREVIEW_SIZE}>
        {/* Lines */}
        {PREVIEW_CONNECTIONS.map(([a, b], i) => (
          <Line key={i} x1={px(a)} y1={py(a)} x2={px(b)} y2={py(b)} stroke={lineColor} strokeWidth={1.5} />
        ))}
        {/* Dots */}
        {Array.from({ length: 25 }, (_, i) => (
          <Circle key={`dot-${i}`} cx={px(i)} cy={py(i)} r={3} fill={dotColor} />
        ))}
        {/* Highlight ring on center */}
        <Circle cx={px(12)} cy={py(12)} r={PREVIEW_PIECE_R + 5} fill="none" stroke={accentColor} strokeWidth={2} opacity={0.7} />
      </Svg>

      {/* Tiger pieces */}
      {PREVIEW_BOARD_TIGER_POS.map((pos) => (
        <View
          key={`t-${pos}`}
          style={[
            styles.previewPiece,
            {
              backgroundColor: tigerColor,
              left: px(pos) - PREVIEW_PIECE_R,
              top: py(pos) - PREVIEW_PIECE_R,
              width: PREVIEW_PIECE_R * 2,
              height: PREVIEW_PIECE_R * 2,
              borderRadius: PREVIEW_PIECE_R,
              borderColor: tigerDesign?.gradient
                ? tigerDesign.gradient[tigerDesign.gradient.length - 1]
                : '#E85D04',
            },
          ]}
        >
          <Text style={{ fontSize: PREVIEW_PIECE_R * 1.1 }}>{tigerDesign?.emoji ?? '🐯'}</Text>
        </View>
      ))}

      {/* Goat pieces */}
      {PREVIEW_BOARD_GOAT_POS.map((pos) => (
        <View
          key={`g-${pos}`}
          style={[
            styles.previewPiece,
            {
              backgroundColor: goatColor,
              left: px(pos) - PREVIEW_PIECE_R,
              top: py(pos) - PREVIEW_PIECE_R,
              width: PREVIEW_PIECE_R * 2,
              height: PREVIEW_PIECE_R * 2,
              borderRadius: PREVIEW_PIECE_R,
              borderColor: goatDesign?.gradient
                ? goatDesign.gradient[goatDesign.gradient.length - 1]
                : '#D6C7B1',
            },
          ]}
        >
          <Text style={{ fontSize: PREVIEW_PIECE_R * 1.1 }}>{goatDesign?.emoji ?? '🐐'}</Text>
        </View>
      ))}
    </View>
  );
};

const ShopScreen: React.FC<ShopScreenProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<Tab>('TIGER');
  const [loading, setLoading] = useState(true);

  // Equipped (saved to storage)
  const [unlockedPieces, setUnlockedPieces] = useState<string[]>([]);
  const [selectedPieces, setSelectedPieces] = useState<{ tiger: string; goat: string }>({
    tiger: 'tiger_classic',
    goat: 'goat_classic',
  });
  const [unlockedBoards, setUnlockedBoards] = useState<string[]>([]);
  const [selectedBoard, setSelectedBoard] = useState<string>('board_classic');

  // Preview state (local, not persisted until equipped)
  const [previewTiger, setPreviewTiger] = useState<string>('');
  const [previewGoat, setPreviewGoat] = useState<string>('');
  const [previewBoard, setPreviewBoard] = useState<string>('');

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const [unPieces, selPieces, unBoards, selBoard] = await Promise.all([
      UserService.getUnlockedDesigns(),
      UserService.getSelectedDesigns(),
      UserService.getUnlockedBoardDesigns(),
      UserService.getSelectedBoardDesign(),
    ]);
    setUnlockedPieces(unPieces);
    setSelectedPieces(selPieces);
    setUnlockedBoards(unBoards);
    setSelectedBoard(selBoard);
    setPreviewTiger(selPieces.tiger);
    setPreviewGoat(selPieces.goat);
    setPreviewBoard(selBoard);
    setLoading(false);
  };

  const handlePreviewPiece = (id: string, type: 'TIGER' | 'GOAT') => {
    if (type === 'TIGER') setPreviewTiger(id);
    else setPreviewGoat(id);
  };

  const handleEquipPiece = async (id: string) => {
    const newSelected = { ...selectedPieces };
    if (activeTab === 'TIGER') {
      newSelected.tiger = id;
      setPreviewTiger(id);
    } else {
      newSelected.goat = id;
      setPreviewGoat(id);
    }
    setSelectedPieces(newSelected);
    await UserService.setSelectedDesigns(newSelected.tiger, newSelected.goat);
  };

  const handlePreviewBoard = (id: string) => {
    setPreviewBoard(id);
  };

  const handleEquipBoard = async (id: string) => {
    setSelectedBoard(id);
    setPreviewBoard(id);
    await UserService.setSelectedBoardDesign(id);
  };

  // Resolve design objects for live preview
  const previewTigerDesign = PIECE_DESIGNS.find((d) => d.id === previewTiger);
  const previewGoatDesign = PIECE_DESIGNS.find((d) => d.id === previewGoat);
  const previewBoardDesign = BOARD_DESIGNS.find((d) => d.id === previewBoard);

  const filteredPieces = PIECE_DESIGNS.filter((d) => d.category === activeTab);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12} style={styles.headerSide}>
          <Text style={styles.headerAction}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Shop</Text>
        <View style={styles.headerSide} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Theme.colors.accent} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Live Preview Section */}
          <View style={styles.previewSection}>
            <Text style={styles.previewLabel}>Live Preview</Text>
            <View style={styles.previewRow}>
              <LivePreview
                tigerDesign={previewTigerDesign}
                goatDesign={previewGoatDesign}
                boardDesign={previewBoardDesign}
              />
              <View style={styles.previewLegend}>
                <View style={styles.legendRow}>
                  <Text style={styles.legendEmoji}>{previewTigerDesign?.emoji ?? '🐯'}</Text>
                  <View>
                    <Text style={styles.legendLabel}>Tiger</Text>
                    <Text style={styles.legendValue} numberOfLines={1}>
                      {previewTigerDesign?.name ?? 'Classic Tiger'}
                    </Text>
                  </View>
                </View>
                <View style={styles.legendRow}>
                  <Text style={styles.legendEmoji}>{previewGoatDesign?.emoji ?? '🐐'}</Text>
                  <View>
                    <Text style={styles.legendLabel}>Goat</Text>
                    <Text style={styles.legendValue} numberOfLines={1}>
                      {previewGoatDesign?.name ?? 'Classic Goat'}
                    </Text>
                  </View>
                </View>
                <View style={styles.legendRow}>
                  <Text style={styles.legendEmoji}>🎨</Text>
                  <View>
                    <Text style={styles.legendLabel}>Board</Text>
                    <Text style={styles.legendValue} numberOfLines={1}>
                      {previewBoardDesign?.name ?? 'Classic Wood'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.previewHint}>Tap any card to preview</Text>
              </View>
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            {(['TIGER', 'GOAT', 'BOARD'] as Tab[]).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, activeTab === tab && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab === 'TIGER' ? '🐯 Tiger' : tab === 'GOAT' ? '🐐 Goat' : '🎨 Board'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Card Grid */}
          <View style={styles.grid}>
            {activeTab === 'BOARD'
              ? BOARD_DESIGNS.map((design) => (
                  <BoardDesignCard
                    key={design.id}
                    design={design}
                    isUnlocked={unlockedBoards.includes(design.id)}
                    isEquipped={selectedBoard === design.id}
                    isPreviewing={previewBoard === design.id && selectedBoard !== design.id}
                    onEquip={handleEquipBoard}
                    onPreview={handlePreviewBoard}
                  />
                ))
              : filteredPieces.map((design) => (
                  <PieceDesignCard
                    key={design.id}
                    design={design}
                    isUnlocked={unlockedPieces.includes(design.id)}
                    isEquipped={
                      activeTab === 'TIGER'
                        ? selectedPieces.tiger === design.id
                        : selectedPieces.goat === design.id
                    }
                    onEquip={handleEquipPiece}
                    onPreview={(id) => handlePreviewPiece(id, activeTab as 'TIGER' | 'GOAT')}
                  />
                ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerSide: {
    width: 60,
  },
  headerAction: {
    color: Theme.colors.textPrimary,
    fontSize: 16,
  },
  title: {
    fontSize: Theme.typography.typeScale.screenTitle.fontSize,
    fontWeight: Theme.typography.typeScale.screenTitle.fontWeight,
    color: Theme.colors.textPrimary,
  },
  scrollContent: {
    paddingBottom: 32,
  },

  // Preview section
  previewSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: Theme.colors.surfaceCard,
    borderRadius: Theme.cards.borderRadius,
    borderWidth: Theme.cards.borderWidth,
    borderColor: Theme.colors.surfaceCardBorder,
    padding: Theme.cards.padding,
  },
  previewLabel: {
    color: Theme.colors.textSecondary,
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  previewBoard: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    width: PREVIEW_SIZE,
    height: PREVIEW_SIZE,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  previewPiece: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
  },
  previewLegend: {
    flex: 1,
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendEmoji: {
    fontSize: 20,
    width: 28,
    textAlign: 'center',
  },
  legendLabel: {
    fontSize: 10,
    color: Theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  legendValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Theme.colors.textPrimary,
  },
  previewHint: {
    fontSize: 10,
    color: Theme.colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 4,
  },

  // Tabs
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabActive: {
    backgroundColor: 'rgba(216,98,43,0.15)',
    borderColor: Theme.colors.accent,
  },
  tabText: {
    color: Theme.colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  tabTextActive: {
    color: Theme.colors.accent,
  },

  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
});

export default ShopScreen;
