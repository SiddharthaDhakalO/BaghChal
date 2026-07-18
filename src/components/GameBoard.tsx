import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import { CONNECTIONS } from '../game-logic/GameEngine';
import { GameState } from '../game-logic/types';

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
}

const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  selectedPosition,
  validMoves,
  lastMove,
  onPositionPress,
}) => {
  const lines: React.ReactElement[] = [];
  CONNECTIONS.forEach((neighbors, from) => {
    for (const to of neighbors) {
      if (to <= from) continue; // draw each edge once
      lines.push(
        <Line
          key={`${from}-${to}`}
          x1={pointX(from)}
          y1={pointY(from)}
          x2={pointX(to)}
          y2={pointY(to)}
          stroke="#8B5E3C"
          strokeWidth={2}
        />,
      );
    }
  });

  return (
    <View style={styles.container}>
      <Svg width={BOARD_SIZE} height={BOARD_SIZE}>
        <G>{lines}</G>

        {/* intersection dots */}
        <G>
          {Array.from({ length: 25 }, (_, i) => (
            <Circle
              key={`dot-${i}`}
              cx={pointX(i)}
              cy={pointY(i)}
              r={4}
              fill="#8B5E3C"
            />
          ))}
        </G>

        {/* last move marker */}
        {lastMove && (
          <Circle
            cx={pointX(lastMove.to)}
            cy={pointY(lastMove.to)}
            r={PIECE_RADIUS + 6}
            fill="none"
            stroke="#E9C46A"
            strokeWidth={2}
            opacity={0.9}
          />
        )}

        {/* valid move indicators */}
        <G>
          {validMoves.map((i) => (
            <Circle
              key={`valid-${i}`}
              cx={pointX(i)}
              cy={pointY(i)}
              r={PIECE_RADIUS * 0.55}
              fill="#2A9D8F"
              opacity={0.55}
            />
          ))}
        </G>

        {/* pieces */}
        <G>
          {gameState.board.map((piece, i) => {
            if (!piece) return null;
            const isTiger = piece === 'TIGER';
            return (
              <G key={`piece-${i}`}>
                {selectedPosition === i && (
                  <Circle
                    cx={pointX(i)}
                    cy={pointY(i)}
                    r={PIECE_RADIUS + 5}
                    fill="none"
                    stroke="#2A9D8F"
                    strokeWidth={3}
                  />
                )}
                <Circle
                  cx={pointX(i)}
                  cy={pointY(i)}
                  r={PIECE_RADIUS}
                  fill={isTiger ? '#E76F51' : '#FDFDF7'}
                  stroke={isTiger ? '#B34A2F' : '#5A5A52'}
                  strokeWidth={2}
                />
                <SvgText
                  x={pointX(i)}
                  y={pointY(i) + PIECE_RADIUS * 0.42}
                  fontSize={PIECE_RADIUS * 1.2}
                  textAnchor="middle"
                >
                  {isTiger ? '🐯' : '🐐'}
                </SvgText>
              </G>
            );
          })}
        </G>

        {/* touch targets on top of everything */}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    backgroundColor: '#F6E7C1',
    borderRadius: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
});

export default GameBoard;
