import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View, Easing } from 'react-native';
import Svg, { Circle, G, Line } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CONNECTIONS } from '../game-logic/GameEngine';
import { BoardDesign, GameState, PieceDesign } from '../game-logic/types';
import { Theme } from '../theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const BOARD_SIZE = Math.min(SCREEN_WIDTH * 0.92, 420);
const PADDING = 26;
const CELL = (BOARD_SIZE - PADDING * 2) / 4;
const PIECE_RADIUS = CELL * 0.32;

const pointX = (index: number) => PADDING + (index % 5) * CELL;
const pointY = (index: number) => PADDING + Math.floor(index / 5) * CELL;

interface GameBoardProps {
  gameState: GameState;
  selectedPosition: number | null;
  validMoves: number[];
  lastMove: { from: number | null; to: number } | null;
  onPositionPress: (position: number) => void;
  tigerDesign?: PieceDesign;
  goatDesign?: PieceDesign;
  boardDesign?: BoardDesign;
}

interface PieceData {
  id: string;
  type: 'TIGER' | 'GOAT';
  position: number;
  animX: Animated.Value;
  animY: Animated.Value;
  scale: Animated.Value;
  opacity: Animated.Value;
  isCaptured?: boolean;
}

const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  selectedPosition,
  validMoves,
  lastMove,
  onPositionPress,
  tigerDesign,
  goatDesign,
  boardDesign,
}) => {
  const [pieces, setPieces] = useState<PieceData[]>([]);
  const isFirstRender = useRef(true);
  const nextId = useRef(0);

  useEffect(() => {
    if (isFirstRender.current) {
      // Initialize pieces
      const initialPieces: PieceData[] = [];
      gameState.board.forEach((type, index) => {
        if (type) {
          initialPieces.push({
            id: `${type}-${nextId.current++}`,
            type,
            position: index,
            animX: new Animated.Value(pointX(index) - PIECE_RADIUS),
            animY: new Animated.Value(pointY(index) - PIECE_RADIUS),
            scale: new Animated.Value(1),
            opacity: new Animated.Value(1),
          });
        }
      });
      setPieces(initialPieces);
      isFirstRender.current = false;
      return;
    }

    setPieces((prevPieces) => {
      let newPieces = [...prevPieces];
      let hapticPlayed = false;

      // 1. Match Tigers
      const boardTigers = gameState.board.map((t, i) => t === 'TIGER' ? i : -1).filter(i => i !== -1);
      const stateTigers = newPieces.filter(p => p.type === 'TIGER');
      
      if (boardTigers.length !== stateTigers.length) {
        // Full reset needed (e.g. New Game)
        isFirstRender.current = true;
        return prevPieces; 
      }

      const movedTiger = stateTigers.find(t => !boardTigers.includes(t.position));
      const newTigerPos = boardTigers.find(pos => !stateTigers.some(t => t.position === pos));
      
      if (movedTiger && newTigerPos !== undefined) {
        const distance = Math.abs(movedTiger.position - newTigerPos);
        const isJump = distance === 2 || distance === 10 || distance === 8 || distance === 12;
        
        movedTiger.position = newTigerPos;
        
        Animated.timing(movedTiger.animX, {
          toValue: pointX(newTigerPos) - PIECE_RADIUS,
          duration: 300,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }).start();
        Animated.timing(movedTiger.animY, {
          toValue: pointY(newTigerPos) - PIECE_RADIUS,
          duration: 300,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }).start();
        
        if (isJump && !hapticPlayed) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          hapticPlayed = true;
        } else if (!hapticPlayed) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          hapticPlayed = true;
        }
      }

      // 2. Match Goats
      const boardGoats = gameState.board.map((t, i) => t === 'GOAT' ? i : -1).filter(i => i !== -1);
      const stateGoats = newPieces.filter(p => p.type === 'GOAT' && !p.isCaptured);

      const unmatchedBoardGoats = boardGoats.filter(pos => !stateGoats.some(g => g.position === pos));
      const unmatchedStateGoats = stateGoats.filter(g => !boardGoats.includes(g.position));

      if (unmatchedBoardGoats.length === 1 && unmatchedStateGoats.length === 1) {
        // Goat moved
        const goatToMove = unmatchedStateGoats[0];
        const newPos = unmatchedBoardGoats[0];
        goatToMove.position = newPos;
        
        Animated.timing(goatToMove.animX, {
          toValue: pointX(newPos) - PIECE_RADIUS,
          duration: 300,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }).start();
        Animated.timing(goatToMove.animY, {
          toValue: pointY(newPos) - PIECE_RADIUS,
          duration: 300,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }).start();

        if (!hapticPlayed) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      } else if (unmatchedBoardGoats.length === 1 && unmatchedStateGoats.length === 0) {
        // Goat placed
        const newPos = unmatchedBoardGoats[0];
        const newGoat: PieceData = {
          id: `GOAT-${nextId.current++}`,
          type: 'GOAT',
          position: newPos,
          animX: new Animated.Value(pointX(newPos) - PIECE_RADIUS),
          animY: new Animated.Value(pointY(newPos) - PIECE_RADIUS),
          scale: new Animated.Value(0),
          opacity: new Animated.Value(0),
        };
        newPieces.push(newGoat);

        Animated.spring(newGoat.scale, {
          toValue: 1,
          friction: 4,
          tension: 100,
          useNativeDriver: true,
        }).start();
        Animated.timing(newGoat.opacity, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }).start();

        if (!hapticPlayed) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      } else if (unmatchedBoardGoats.length === 0 && unmatchedStateGoats.length > 0) {
        // Goat(s) captured or undone
        unmatchedStateGoats.forEach(capturedGoat => {
          capturedGoat.isCaptured = true;
          Animated.parallel([
            Animated.timing(capturedGoat.scale, {
              toValue: 0,
              duration: 250,
              useNativeDriver: true,
            }),
            Animated.timing(capturedGoat.opacity, {
              toValue: 0,
              duration: 250,
              useNativeDriver: true,
            })
          ]).start();
        });
      } else if (unmatchedBoardGoats.length > 1 || unmatchedStateGoats.length > 1) {
        // Massive desync (like undo). Fallback: Hard reset pieces based on board
        isFirstRender.current = true;
        return prevPieces;
      }

      return newPieces;
    });
  }, [gameState]);

  // Handle hard reset fallback
  useEffect(() => {
    if (isFirstRender.current) {
      const initialPieces: PieceData[] = [];
      gameState.board.forEach((type, index) => {
        if (type) {
          initialPieces.push({
            id: `${type}-${nextId.current++}`,
            type,
            position: index,
            animX: new Animated.Value(pointX(index) - PIECE_RADIUS),
            animY: new Animated.Value(pointY(index) - PIECE_RADIUS),
            scale: new Animated.Value(1),
            opacity: new Animated.Value(1),
          });
        }
      });
      setPieces(initialPieces);
      isFirstRender.current = false;
    }
  }, [isFirstRender.current, gameState.board]);

  const lineColor = boardDesign?.lineColor ?? '#8B5E3C';
  const dotColor = boardDesign?.dotColor ?? '#8B5E3C';
  const accentColor = boardDesign?.accentColor ?? Theme.colors.accent;

  const lines: React.ReactElement[] = [];
  CONNECTIONS.forEach((neighbors, from) => {
    for (const to of neighbors) {
      if (to <= from) continue;
      lines.push(
        <Line
          key={`${from}-${to}`}
          x1={pointX(from)}
          y1={pointY(from)}
          x2={pointX(to)}
          y2={pointY(to)}
          stroke={lineColor}
          strokeWidth={2}
        />,
      );
    }
  });

  return (
    <View style={[styles.container, boardDesign ? { backgroundColor: boardDesign.boardColor } : {}]}>
      <Svg width={BOARD_SIZE} height={BOARD_SIZE}>
        <G>{lines}</G>
        
        {/* Intersection dots */}
        <G>
          {Array.from({ length: 25 }, (_, i) => (
            <Circle
              key={`dot-${i}`}
              cx={pointX(i)}
              cy={pointY(i)}
              r={4}
              fill={dotColor}
            />
          ))}
        </G>

        {/* Selected / Last Move indicators */}
        {lastMove && lastMove.to !== selectedPosition && (
          <Circle
            cx={pointX(lastMove.to)}
            cy={pointY(lastMove.to)}
            r={PIECE_RADIUS + 6}
            fill="none"
            stroke={accentColor}
            strokeWidth={2}
            opacity={0.6}
          />
        )}
        
        {selectedPosition !== null && (
          <Circle
            cx={pointX(selectedPosition)}
            cy={pointY(selectedPosition)}
            r={PIECE_RADIUS + 6}
            fill="none"
            stroke={accentColor}
            strokeWidth={3}
          />
        )}

        {/* Valid move indicators (Glowing Rings) */}
        <G>
          {validMoves.map((i) => (
            <Circle
              key={`valid-${i}`}
              cx={pointX(i)}
              cy={pointY(i)}
              r={PIECE_RADIUS * 0.55}
              fill="none"
              stroke={accentColor}
              strokeWidth={3}
              opacity={0.8}
            />
          ))}
        </G>
        
        {/* Touch targets on top of everything */}
        <G>
          {Array.from({ length: 25 }, (_, i) => (
            <Circle
              key={`touch-${i}`}
              cx={pointX(i)}
              cy={pointY(i)}
              r={CELL * 0.42}
              fill="transparent"
              onPress={() => onPositionPress(i)}
            />
          ))}
        </G>
      </Svg>

      {/* Animated Pieces */}
      {pieces.map((piece) => {
        const isTiger = piece.type === 'TIGER';
        const design = isTiger ? tigerDesign : goatDesign;
        const backgroundColor = design
          ? design.color
          : isTiger ? Theme.colors.accent : Theme.colors.surfaceCard;
        const borderColor = design
          ? (design.gradient ? design.gradient[design.gradient.length - 1] : design.color)
          : isTiger ? Theme.colors.accentDark : Theme.colors.surfaceCardBorder;
        return (
          <Animated.View
            key={piece.id}
            style={[
              styles.piece,
              {
                transform: [
                  { translateX: piece.animX },
                  { translateY: piece.animY },
                  { scale: piece.scale },
                ],
                opacity: piece.opacity,
                backgroundColor,
                borderColor,
              },
            ]}
            pointerEvents="none"
          >
            {design?.emoji ? (
              <Text style={{ fontSize: PIECE_RADIUS * 1.1 }}>{design.emoji}</Text>
            ) : (
              <MaterialCommunityIcons
                name={isTiger ? 'fire' : 'leaf'}
                size={PIECE_RADIUS * 1.25}
                color={isTiger ? Theme.colors.background : Theme.colors.textPrimary}
              />
            )}
          </Animated.View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    backgroundColor: Theme.colors.boardBase,
    borderRadius: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    position: 'relative',
  },
  piece: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: PIECE_RADIUS * 2,
    height: PIECE_RADIUS * 2,
    borderRadius: PIECE_RADIUS,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
});

export default GameBoard;
