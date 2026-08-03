import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import GameBoard from '../components/GameBoard';
import { getBestMove } from '../game-logic/AI';
import {
  applyMove,
  getValidDestinations,
  newGame,
} from '../game-logic/GameEngine';
import {
  GameMode,
  GameResult,
  GameState,
  GOATS_TO_WIN,
  PieceDesign,
  BoardDesign,
  Player,
  TOTAL_GOATS,
  AIDifficulty,
} from '../game-logic/types';
import UserService from '../services/UserService';
import { ACHIEVEMENTS } from '../data/achievements';
import { PIECE_DESIGNS } from '../data/pieceDesigns';
import { BOARD_DESIGNS } from '../data/boardDesigns';
import { Theme } from '../theme';

const AI_MOVE_DELAY_MS = 400;

interface GameScreenProps {
  mode: GameMode;
  difficulty?: AIDifficulty;
  onExit: () => void;
}

const playerLabel = (player: Player) =>
  player === 'TIGER' ? 'Tigers' : 'Goats';

interface GameRewards {
  xpGained: number;
  leveledUp: boolean;
  unlockedAchievements: string[];
}

const GameScreen: React.FC<GameScreenProps> = ({ mode, difficulty = 3, onExit }) => {
  const [history, setHistory] = useState<GameState[]>([newGame()]);
  const [selected, setSelected] = useState<number | null>(null);
  const [rewards, setRewards] = useState<GameRewards | null>(null);
  const [tigerDesign, setTigerDesign] = useState<PieceDesign | undefined>();
  const [goatDesign, setGoatDesign] = useState<PieceDesign | undefined>();
  const [boardDesign, setBoardDesign] = useState<BoardDesign | undefined>();
  const [confirmRestart, setConfirmRestart] = useState(false);
  const restartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gameStartTime = useRef(Date.now());
  const resultRecorded = useRef(false);

  const state = history[history.length - 1];
  const aiPlayer: Player | null =
    mode === 'AI_GOAT' ? 'TIGER' : mode === 'AI_TIGER' ? 'GOAT' : null;
  const playerRole: Player | null =
    mode === 'AI_GOAT' ? 'GOAT' : mode === 'AI_TIGER' ? 'TIGER' : null;
  const isAiTurn = !state.winner && state.turn === aiPlayer;

  useEffect(() => {
    Promise.all([
      UserService.getSelectedDesigns(),
      UserService.getSelectedBoardDesign(),
    ]).then(([{ tiger, goat }, boardId]) => {
      setTigerDesign(PIECE_DESIGNS.find((d) => d.id === tiger));
      setGoatDesign(PIECE_DESIGNS.find((d) => d.id === goat));
      setBoardDesign(BOARD_DESIGNS.find((d) => d.id === boardId));
    });
  }, []);

  useEffect(() => {
    if (!state.winner || resultRecorded.current) return;
    resultRecorded.current = true;

    const result: GameResult = {
      winner: state.winner,
      playerRole,
      aiDifficulty: mode === 'LOCAL' ? undefined : difficulty,
      moves: state.moveHistory.length,
      duration: Math.floor((Date.now() - gameStartTime.current) / 1000),
      goatsCaptured: state.goatsCaptured,
      timestamp: Date.now(),
    };
    UserService.recordGameResult(result).then(setRewards);
  }, [state.winner]);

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
    setRewards(null);
    gameStartTime.current = Date.now();
    resultRecorded.current = false;
  };

  const handleRestartPress = () => {
    if (!confirmRestart) {
      setConfirmRestart(true);
      if (restartTimer.current) clearTimeout(restartTimer.current);
      restartTimer.current = setTimeout(() => {
        setConfirmRestart(false);
      }, 3000);
    } else {
      if (restartTimer.current) clearTimeout(restartTimer.current);
      setConfirmRestart(false);
      handleNewGame();
    }
  };

  const statusText = state.winner
    ? `${playerLabel(state.winner)} win!`
    : isAiTurn
      ? 'AI is thinking…'
      : state.turn === 'GOAT' && state.phase === 'PLACEMENT'
        ? `Goats — place a goat`
        : `${playerLabel(state.turn)} to move`;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Merged Header: Back button + Turn Indicator in header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onExit} hitSlop={12}>
            <Text style={styles.headerAction}>‹ Menu</Text>
          </TouchableOpacity>
          <View style={styles.headerTurnContainer}>
            <MaterialCommunityIcons
              name={state.turn === 'TIGER' ? 'fire' : 'leaf'}
              size={18}
              color={state.turn === 'TIGER' ? Theme.colors.accent : Theme.colors.textPrimary}
            />
            <Text style={styles.headerTurnText}>{statusText}</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        {/* Slim single-line stats row */}
        <View style={styles.slimStatsRow}>
          <View style={styles.slimStatItem}>
            <Text style={styles.slimStatLabel}>GOATS PLACED</Text>
            <Text style={styles.slimStatValue}>
              {state.goatsPlaced}/{TOTAL_GOATS}
            </Text>
          </View>
          <View style={styles.slimStatItemRight}>
            <Text style={styles.slimStatLabel}>CAPTURED</Text>
            <Text style={styles.slimStatDangerValue}>
              {state.goatsCaptured}/{GOATS_TO_WIN}
            </Text>
          </View>
        </View>

        {/* Expanded middle board container */}
        <View style={styles.boardWrapper}>
          <GameBoard
            gameState={state}
            selectedPosition={selected}
            validMoves={validMoves}
            lastMove={lastMove}
            onPositionPress={handlePositionPress}
            tigerDesign={tigerDesign}
            goatDesign={goatDesign}
            boardDesign={boardDesign}
          />
        </View>

        {/* Controls: Undo (neutral outline) vs Restart (danger outline + 1-tap confirm) */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.undoButton, history.length <= 1 && styles.disabled]}
            onPress={handleUndo}
            disabled={history.length <= 1}
          >
            <Text style={styles.undoButtonText}>↩ Undo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.restartOutlineButton, confirmRestart && styles.restartOutlineButtonConfirm]}
            onPress={handleRestartPress}
            activeOpacity={0.8}
          >
            <Text style={styles.restartOutlineButtonText}>
              {confirmRestart ? 'Tap to confirm' : '⟳ Restart'}
            </Text>
          </TouchableOpacity>
        </View>

        {state.winner && (
          <View style={styles.overlay} pointerEvents="box-none">
            <View style={styles.winnerCard}>
              <MaterialCommunityIcons 
                name={state.winner === 'TIGER' ? 'paw' : 'sheep'} 
                size={52} 
                color={state.winner === 'TIGER' ? Theme.colors.accent : Theme.colors.textPrimary} 
              />
              <Text style={styles.winnerText}>
                {playerLabel(state.winner)} win!
              </Text>
              <Text style={styles.winnerDetail}>
                {state.winner === 'TIGER'
                  ? `Tigers captured ${state.goatsCaptured} goats.`
                  : 'All tigers are trapped.'}
              </Text>
              {rewards && rewards.xpGained > 0 && (
                <View style={styles.rewardsSection}>
                  <View style={styles.xpBadge}>
                    <MaterialCommunityIcons name="star-four-points" size={Theme.typography.iconSize} color={Theme.colors.accent} />
                    <Text style={styles.xpBadgeText}>+{rewards.xpGained} XP</Text>
                  </View>
                  {rewards.leveledUp && (
                    <Text style={styles.levelUpText}>🎉 Level Up!</Text>
                  )}
                  {rewards.unlockedAchievements.map((id) => {
                    const ach = ACHIEVEMENTS.find((a) => a.id === id);
                    if (!ach) return null;
                    return (
                      <Text key={id} style={styles.achievementUnlockText}>
                        {ach.icon} Achievement: {ach.name}
                      </Text>
                    );
                  })}
                </View>
              )}
              {/* Play again is the primary CTA post-game -> accent color */}
              <TouchableOpacity
                style={styles.playAgainButton}
                onPress={handleNewGame}
              >
                <Text style={styles.playAgainButtonText}>Play again</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onExit} hitSlop={8}>
                <Text style={styles.winnerMenuLink}>Back to menu</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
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
    color: Theme.colors.textPrimary,
    fontSize: 16,
    width: 60,
  },
  headerSpacer: {
    width: 60,
  },
  headerTurnContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTurnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
  },
  slimStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 6,
    marginBottom: 4,
  },
  slimStatItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  slimStatItemRight: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  slimStatLabel: {
    color: Theme.colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  slimStatValue: {
    color: Theme.colors.textPrimary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  slimStatDangerValue: {
    color: Theme.colors.danger,
    fontSize: 14,
    fontWeight: 'bold',
  },
  boardWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 20,
    marginBottom: 16,
    marginTop: 8,
  },
  undoButton: {
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 14,
    flex: 1,
    alignItems: 'center',
  },
  undoButtonText: {
    color: Theme.colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  restartOutlineButton: {
    backgroundColor: 'transparent',
    borderColor: Theme.colors.dangerBorder,
    borderWidth: 1.5,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
    flex: 1,
    alignItems: 'center',
  },
  restartOutlineButtonConfirm: {
    backgroundColor: 'rgba(178, 58, 46, 0.15)',
    borderColor: Theme.colors.danger,
  },
  restartOutlineButtonText: {
    color: Theme.colors.danger,
    fontSize: 15,
    fontWeight: 'bold',
  },
  disabled: {
    opacity: 0.4,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  winnerCard: {
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: 1,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    width: '78%',
  },
  winnerText: {
    color: Theme.colors.textPrimary,
    fontSize: 24,
    fontWeight: 'bold',
  },
  winnerDetail: {
    color: Theme.colors.textSecondary,
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
  },
  winnerMenuLink: {
    color: Theme.colors.textSecondary,
    fontSize: 15,
    marginTop: 6,
  },
  playAgainButton: {
    backgroundColor: Theme.colors.accent,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  playAgainButtonText: {
    color: Theme.colors.background,
    fontSize: 15,
    fontWeight: 'bold',
  },
  rewardsSection: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(216, 98, 43, 0.15)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
  },
  xpBadgeText: {
    color: Theme.colors.accent,
    fontWeight: 'bold',
    fontSize: 15,
  },
  levelUpText: {
    color: Theme.colors.textPrimary,
    fontWeight: 'bold',
    fontSize: 15,
  },
  achievementUnlockText: {
    color: Theme.colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
});

export default GameScreen;
