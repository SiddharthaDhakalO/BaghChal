import { applyMove, getLegalMoves, JUMPS } from './GameEngine';
import { AIDifficulty, DIFFICULTY_CONFIG, GameState, Move, Player } from './types';

/**
 * Minimax with alpha-beta pruning. Scores are from the tigers' perspective;
 * the tiger player maximizes and the goat player minimizes.
 */

const WIN_SCORE = 1_000_000;

function evaluate(state: GameState): number {
  if (state.winner === 'TIGER') return WIN_SCORE;
  if (state.winner === 'GOAT') return -WIN_SCORE;

  let score = state.goatsCaptured * 500;

  const tigerMoves = getLegalMoves(state, 'TIGER');
  score += tigerMoves.length * 10;
  // A goat currently capturable is a liability for the goat side.
  score += tigerMoves.filter((m) => m.captured !== undefined).length * 120;

  // Goats on the board restrict tigers; reward keeping them alive and placed.
  score -= (state.goatsPlaced - state.goatsCaptured) * 20;

  return score;
}

function orderMoves(moves: Move[]): Move[] {
  // Searching captures first improves pruning.
  return moves
    .slice()
    .sort((a, b) => Number(b.captured !== undefined) - Number(a.captured !== undefined));
}

function minimax(
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
): number {
  if (state.winner || depth === 0) {
    // Prefer faster wins / slower losses.
    const score = evaluate(state);
    return score > 0 ? score + depth : score - depth;
  }

  const moves = orderMoves(getLegalMoves(state, state.turn));
  const maximizing = state.turn === 'TIGER';
  let best = maximizing ? -Infinity : Infinity;

  for (const move of moves) {
    const next = applyMove(state, move);
    if (!next) continue;
    const value = minimax(next, depth - 1, alpha, beta);
    if (maximizing) {
      best = Math.max(best, value);
      alpha = Math.max(alpha, value);
    } else {
      best = Math.min(best, value);
      beta = Math.min(beta, value);
    }
    if (beta <= alpha) break;
  }
  return best;
}

export function getBestMove(
  state: GameState,
  player: Player,
  difficulty: AIDifficulty = 3,
): Move | null {
  const moves = orderMoves(getLegalMoves(state, player));
  if (moves.length === 0) return null;

  const config = DIFFICULTY_CONFIG[difficulty];

  // At lower difficulties, occasionally pick a completely random legal move.
  if (config.randomChance > 0 && Math.random() < config.randomChance) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const depth =
    state.phase === 'PLACEMENT' ? config.placementDepth : config.movementDepth;
  const maximizing = player === 'TIGER';

  let bestScore = maximizing ? -Infinity : Infinity;
  let bestMoves: Move[] = [];

  for (const move of moves) {
    const next = applyMove(state, move);
    if (!next) continue;
    const value = minimax(next, depth - 1, -Infinity, Infinity);
    if (value === bestScore) {
      bestMoves.push(move);
    } else if (maximizing ? value > bestScore : value < bestScore) {
      bestScore = value;
      bestMoves = [move];
    }
  }

  // Break ties randomly so games don't repeat.
  return bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? moves[0];
}

