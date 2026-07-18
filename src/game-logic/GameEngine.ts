import {
  GameState,
  Move,
  Player,
  GOATS_TO_WIN,
  TOTAL_GOATS,
} from './types';

/**
 * Board topology.
 *
 * The traditional Bagh-Chal board is a 5x5 grid of intersections joined by
 * horizontal and vertical lines everywhere, plus diagonal lines only where
 * they are drawn: the two main diagonals and the rhombus connecting the four
 * edge midpoints. A point has diagonal connections exactly when
 * (row + col) is even.
 */
const SIZE = 5;

const ORTHOGONAL_DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const DIAGONAL_DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

const inBounds = (row: number, col: number) =>
  row >= 0 && row < SIZE && col >= 0 && col < SIZE;

const toIndex = (row: number, col: number) => row * SIZE + col;

function buildConnections(): number[][] {
  const connections: number[][] = [];
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const neighbors: number[] = [];
      const dirs =
        (row + col) % 2 === 0
          ? [...ORTHOGONAL_DIRS, ...DIAGONAL_DIRS]
          : ORTHOGONAL_DIRS;
      for (const [dr, dc] of dirs) {
        const r = row + dr;
        const c = col + dc;
        if (inBounds(r, c)) neighbors.push(toIndex(r, c));
      }
      connections.push(neighbors);
    }
  }
  return connections;
}

export const CONNECTIONS: ReadonlyArray<ReadonlyArray<number>> =
  buildConnections();

/**
 * Precomputed tiger jumps: for each point, the list of (over, to) pairs where
 * both hops follow board lines in the same straight direction.
 */
function buildJumps(): Array<Array<{ over: number; to: number }>> {
  const jumps: Array<Array<{ over: number; to: number }>> = [];
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const from = toIndex(row, col);
      const list: Array<{ over: number; to: number }> = [];
      for (const [dr, dc] of [...ORTHOGONAL_DIRS, ...DIAGONAL_DIRS]) {
        const midRow = row + dr;
        const midCol = col + dc;
        const toRow = row + 2 * dr;
        const toCol = col + 2 * dc;
        if (!inBounds(midRow, midCol) || !inBounds(toRow, toCol)) continue;
        const over = toIndex(midRow, midCol);
        const to = toIndex(toRow, toCol);
        // Both segments must be real board lines.
        if (CONNECTIONS[from].includes(over) && CONNECTIONS[over].includes(to)) {
          list.push({ over, to });
        }
      }
      jumps.push(list);
    }
  }
  return jumps;
}

export const JUMPS: ReadonlyArray<ReadonlyArray<{ over: number; to: number }>> =
  buildJumps();

export function newGame(): GameState {
  const board: GameState['board'] = Array(25).fill(null);
  board[0] = 'TIGER';
  board[4] = 'TIGER';
  board[20] = 'TIGER';
  board[24] = 'TIGER';
  return {
    board,
    turn: 'GOAT',
    phase: 'PLACEMENT',
    goatsPlaced: 0,
    goatsCaptured: 0,
    winner: null,
    moveHistory: [],
  };
}

/** All legal moves for the given player in the given state. */
export function getLegalMoves(state: GameState, player: Player): Move[] {
  if (state.winner) return [];
  const moves: Move[] = [];

  if (player === 'GOAT' && state.phase === 'PLACEMENT') {
    for (let i = 0; i < 25; i++) {
      if (state.board[i] === null) moves.push({ from: null, to: i });
    }
    return moves;
  }

  for (let i = 0; i < 25; i++) {
    if (state.board[i] !== player) continue;
    for (const to of CONNECTIONS[i]) {
      if (state.board[to] === null) moves.push({ from: i, to });
    }
    if (player === 'TIGER') {
      for (const { over, to } of JUMPS[i]) {
        if (state.board[over] === 'GOAT' && state.board[to] === null) {
          moves.push({ from: i, to, captured: over });
        }
      }
    }
  }
  return moves;
}

/** Legal destination points for the piece at `position` (for UI highlighting). */
export function getValidDestinations(
  state: GameState,
  position: number,
): number[] {
  const piece = state.board[position];
  if (!piece || piece !== state.turn || state.winner) return [];
  // Goats cannot move their placed pieces until the placement phase is over.
  if (piece === 'GOAT' && state.phase === 'PLACEMENT') return [];
  return getLegalMoves(state, piece)
    .filter((m) => m.from === position)
    .map((m) => m.to);
}

/**
 * Apply a move, returning the resulting state (input state is not mutated).
 * Returns null if the move is illegal.
 */
export function applyMove(state: GameState, move: Move): GameState | null {
  if (state.winner) return null;

  const legal = getLegalMoves(state, state.turn).some(
    (m) => m.from === move.from && m.to === move.to,
  );
  if (!legal) return null;

  const board = state.board.slice();
  let goatsPlaced = state.goatsPlaced;
  let goatsCaptured = state.goatsCaptured;
  let captured: number | undefined;

  if (move.from === null) {
    board[move.to] = 'GOAT';
    goatsPlaced++;
  } else {
    const piece = board[move.from];
    board[move.from] = null;
    board[move.to] = piece;
    if (piece === 'TIGER' && !CONNECTIONS[move.from].includes(move.to)) {
      // A non-adjacent legal tiger move is a jump; remove the goat in between.
      captured = JUMPS[move.from].find((j) => j.to === move.to)!.over;
      board[captured] = null;
      goatsCaptured++;
    }
  }

  const next: GameState = {
    board,
    turn: state.turn === 'TIGER' ? 'GOAT' : 'TIGER',
    phase: goatsPlaced >= TOTAL_GOATS ? 'MOVEMENT' : 'PLACEMENT',
    goatsPlaced,
    goatsCaptured,
    winner: null,
    moveHistory: [...state.moveHistory, { ...move, captured }],
  };

  next.winner = computeWinner(next);
  return next;
}

/**
 * Win conditions, checked from the resulting position regardless of turn:
 * - Tigers win at GOATS_TO_WIN captures.
 * - The side to move loses if it has no legal move (goats always have a
 *   placement available during the placement phase, so in practice this is
 *   "goats win by immobilizing all four tigers"; a fully-blocked goat side
 *   loses symmetrically).
 */
function computeWinner(state: GameState): Player | null {
  if (state.goatsCaptured >= GOATS_TO_WIN) return 'TIGER';
  if (getLegalMoves(state, state.turn).length === 0) {
    return state.turn === 'TIGER' ? 'GOAT' : 'TIGER';
  }
  return null;
}
