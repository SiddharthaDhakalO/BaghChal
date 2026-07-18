import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import GameBoard from '../components/GameBoard';
import { getBestMove } from '../game-logic/AI';
import {
  applyMove,
  getValidDestinations,
  newGame,
} from '../game-logic/GameEngine';
import {
  GameMode,
  GameState,
  GOATS_TO_WIN,
  Player,
  TOTAL_GOATS,
  AIDifficulty,
} from '../game-logic/types';

const AI_MOVE_DELAY_MS = 400;

interface GameScreenProps {
  mode: GameMode;
  difficulty?: AIDifficulty;
  onExit: () => void;
}

const playerLabel = (player: Player) =>
  player === 'TIGER' ? '🐯 Tigers' : '🐐 Goats';

const GameScreen: React.FC<GameScreenProps> = ({ mode, difficulty = 3, onExit }) => {
  // Full state history; the last entry is the current position. Kept so Undo
  // can rewind to the previous human turn.
  const [history, setHistory] = useState<GameState[]>([newGame()]);
  const [selected, setSelected] = useState<number | null>(null);

  const state = history[history.length - 1];
  const aiPlayer: Player | null =
    mode === 'AI_GOAT' ? 'TIGER' : mode === 'AI_TIGER' ? 'GOAT' : null;
  const isAiTurn = !state.winner && state.turn === aiPlayer;

  const validMoves = useMemo(
    () => (selected !== null ? getValidDestinations(state, selected) : []),
    [state, selected],
  );

  const lastMove =
    state.moveHistory.length > 0
      ? state.moveHistory[state.moveHistory.length - 1]
      : null;

  useEffect(() => {
    if (!isAiTurn) return;
    const timer = setTimeout(() => {
      const move = getBestMove(state, state.turn, difficulty);
      if (!move) return;
      const next = applyMove(state, move);
      if (next) setHistory((h) => [...h, next]);
    }, AI_MOVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isAiTurn, state, difficulty]);

  const pushState = useCallback((next: GameState) => {
    setHistory((h) => [...h, next]);
    setSelected(null);
  }, []);

  const handlePositionPress = (position: number) => {
    if (state.winner || isAiTurn) return;

    // Goat placement: tapping any empty point drops a goat.
    if (state.turn === 'GOAT' && state.phase === 'PLACEMENT') {
      if (state.board[position] === null) {
        const next = applyMove(state, { from: null, to: position });
        if (next) pushState(next);
      }
      return;
    }

    if (selected === null) {
      if (state.board[position] === state.turn) setSelected(position);
      return;
    }
    if (selected === position) {
      setSelected(null);
      return;
    }
    if (state.board[position] === state.turn) {
      setSelected(position);
      return;
    }
    const next = applyMove(state, { from: selected, to: position });
    if (next) pushState(next);
  };

  const handleUndo = () => {
    setSelected(null);
    setHistory((h) => {
      // Rewind to the most recent earlier position where the human is to move.
      let i = h.length - 2;
      if (aiPlayer !== null) {
        while (i > 0 && h[i].turn === aiPlayer) i--;
      }
      return i >= 0 ? h.slice(0, i + 1) : h;
    });
  };

  const handleNewGame = () => {
    setHistory([newGame()]);
    setSelected(null);
  };

  const statusText = state.winner
    ? `${playerLabel(state.winner)} win!`
    : isAiTurn
      ? 'AI is thinking…'
      : state.turn === 'GOAT' && state.phase === 'PLACEMENT'
        ? `${playerLabel('GOAT')} — place a goat`
        : `${playerLabel(state.turn)} to move`;

  return (
    <LinearGradient colors={['#264653', '#1B3540']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onExit} hitSlop={12}>
            <Text style={styles.headerAction}>‹ Menu</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Bagh-Chal</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.scorePanel}>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Goats placed</Text>
            <Text style={styles.scoreValue}>
              {state.goatsPlaced}/{TOTAL_GOATS}
            </Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Goats captured</Text>
            <Text style={[styles.scoreValue, { color: '#E76F51' }]}>
              {state.goatsCaptured}/{GOATS_TO_WIN}
            </Text>
          </View>
        </View>

        <Text style={styles.status}>{statusText}</Text>

        <GameBoard
          gameState={state}
          selectedPosition={selected}
          validMoves={validMoves}
          lastMove={lastMove}
          onPositionPress={handlePositionPress}
        />

        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.controlButton, history.length <= 1 && styles.disabled]}
            onPress={handleUndo}
            disabled={history.length <= 1}
          >
            <Text style={styles.controlText}>↩ Undo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.controlButton, styles.newGameButton]}
            onPress={handleNewGame}
          >
            <Text style={styles.controlText}>⟳ New Game</Text>
          </TouchableOpacity>
        </View>

        {state.winner && (
          <View style={styles.overlay} pointerEvents="box-none">
            <View style={styles.winnerCard}>
              <Text style={styles.winnerEmoji}>
                {state.winner === 'TIGER' ? '🐯' : '🐐'}
              </Text>
              <Text style={styles.winnerText}>
                {playerLabel(state.winner)} win!
              </Text>
              <Text style={styles.winnerDetail}>
                {state.winner === 'TIGER'
                  ? `Tigers captured ${state.goatsCaptured} goats.`
                  : 'All tigers are trapped.'}
              </Text>
              <TouchableOpacity
                style={[styles.controlButton, styles.newGameButton]}
                onPress={handleNewGame}
              >
                <Text style={styles.controlText}>Play again</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onExit} hitSlop={8}>
                <Text style={styles.winnerMenuLink}>Back to menu</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerAction: {
    color: '#FDFDF7',
    fontSize: 17,
    width: 70,
  },
  headerSpacer: {
    width: 70,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FDFDF7',
  },
  scorePanel: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(253,253,247,0.08)',
    marginHorizontal: 16,
    borderRadius: 12,
    paddingVertical: 12,
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreLabel: {
    color: '#FDFDF7',
    opacity: 0.7,
    fontSize: 12,
  },
  scoreValue: {
    color: '#FDFDF7',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 2,
  },
  status: {
    textAlign: 'center',
    color: '#E9C46A',
    fontSize: 17,
    fontWeight: '600',
    marginVertical: 14,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    marginTop: 20,
  },
  controlButton: {
    backgroundColor: 'rgba(253,253,247,0.15)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  newGameButton: {
    backgroundColor: '#E76F51',
  },
  disabled: {
    opacity: 0.4,
  },
  controlText: {
    color: '#FDFDF7',
    fontSize: 15,
    fontWeight: '600',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  winnerCard: {
    backgroundColor: '#264653',
    borderColor: 'rgba(253,253,247,0.2)',
    borderWidth: 1,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    width: '78%',
  },
  winnerEmoji: {
    fontSize: 52,
  },
  winnerText: {
    color: '#FDFDF7',
    fontSize: 24,
    fontWeight: 'bold',
  },
  winnerDetail: {
    color: '#FDFDF7',
    opacity: 0.7,
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
  },
  winnerMenuLink: {
    color: '#E9C46A',
    fontSize: 15,
    marginTop: 6,
  },
});

export default GameScreen;
