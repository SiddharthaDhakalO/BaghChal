/* Sanity tests for the Bagh-Chal engine + AI. Run with:
 *   npx tsc scripts/engine-test.ts --outDir .test-build --module commonjs \
 *     --target es2020 --esModuleInterop --skipLibCheck
 *   node .test-build/scripts/engine-test.js
 */
import {
  newGame,
  applyMove,
  getLegalMoves,
  getValidDestinations,
  CONNECTIONS,
  JUMPS,
} from '../src/game-logic/GameEngine';
import { getBestMove } from '../src/game-logic/AI';
import type { GameState } from '../src/game-logic/types';

let passed = 0;
let failed = 0;
function assert(cond: boolean, name: string) {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error('FAIL:', name);
  }
}

// --- Topology ---
// Point 1 (row0,col1) is a non-diagonal point: neighbors must be 0, 2, 6 only.
assert(
  JSON.stringify([...CONNECTIONS[1]].sort((a, b) => a - b)) === '[0,2,6]',
  'point 1 has only orthogonal neighbors',
);
// Corner 0 has diagonal to 6.
assert(CONNECTIONS[0].includes(6), 'corner 0 connects diagonally to 6');
// Center 12 has 8 neighbors.
assert(CONNECTIONS[12].length === 8, 'center has 8 neighbors');
// Jump from 0 over 6 to 12 exists; jump from 1 over 6 to 11 must NOT (1-6-11 is not a straight drawn line... actually 1->6 vertical? 1 is (0,1), 6 is (1,1): vertical. 11 is (2,1). That IS a straight vertical line and both are edges. It should exist.)
assert(JUMPS[0].some((j) => j.over === 6 && j.to === 12), 'jump 0 over 6 to 12');
assert(JUMPS[1].some((j) => j.over === 6 && j.to === 11), 'vertical jump 1-6-11');
// No diagonal jump from 1 (odd point has no diagonals).
assert(!JUMPS[1].some((j) => j.over === 5 || j.over === 7), 'no diagonal jumps from point 1');

// --- Initial state ---
let s = newGame();
assert(s.board[0] === 'TIGER' && s.board[4] === 'TIGER' && s.board[20] === 'TIGER' && s.board[24] === 'TIGER', 'tigers at corners');
assert(s.turn === 'GOAT' && s.phase === 'PLACEMENT', 'goats start, placement phase');
assert(getLegalMoves(s, 'GOAT').length === 21, 'goat has 21 placement options');

// --- Placement + tiger moves during placement ---
let s1 = applyMove(s, { from: null, to: 12 })!;
assert(s1 !== null && s1.board[12] === 'GOAT' && s1.goatsPlaced === 1, 'goat placed at center');
assert(s1.turn === 'TIGER', 'tiger to move after placement');
const tigerMoves = getLegalMoves(s1, 'TIGER');
assert(tigerMoves.length > 0, 'tigers CAN move during placement phase');

// --- Capture ---
// Place goat at 6 (adjacent+diagonal to tiger at 0), landing square 12 occupied -> place goat at 1 instead.
// Fresh game: goat at 1, tiger 0 can jump 0-1-2? 0->1 orthogonal, 1->2 orthogonal, straight line. Yes.
s = newGame();
s1 = applyMove(s, { from: null, to: 1 })!;
const captures = getLegalMoves(s1, 'TIGER').filter((m) => m.captured !== undefined);
assert(captures.some((m) => m.from === 0 && m.to === 2 && m.captured === 1), 'tiger can jump 0 over 1 to 2');
const s2 = applyMove(s1, { from: 0, to: 2 })!;
assert(s2.board[1] === null && s2.board[2] === 'TIGER' && s2.goatsCaptured === 1, 'capture removes goat');

// --- Illegal moves rejected ---
assert(applyMove(s2, { from: null, to: 2 }) === null, 'cannot place on occupied point');
s = newGame();
assert(applyMove(s, { from: 0, to: 1 }) === null, 'goat player cannot move a tiger');
// Goat cannot move during placement.
s1 = applyMove(s, { from: null, to: 12 })!;
const sT = applyMove(s1, { from: 0, to: 6 })!; // tiger steps 0->6? 0 and 6 connected diagonally, 6 empty. yes.
assert(sT !== null, 'tiger step 0->6 works');
assert(applyMove(sT, { from: 12, to: 11 }) === null, 'goat cannot MOVE during placement');
assert(getValidDestinations(sT, 12).length === 0, 'no destinations for goat during placement');

// --- Tiger win at 5 captures ---
// Construct state directly.
const winState: GameState = {
  ...newGame(),
  goatsCaptured: 4,
  goatsPlaced: 10,
  board: (() => {
    const b: (typeof s.board) = Array(25).fill(null);
    b[0] = 'TIGER'; b[4] = 'TIGER'; b[20] = 'TIGER'; b[24] = 'TIGER';
    b[1] = 'GOAT'; b[10] = 'GOAT';
    return b;
  })(),
  turn: 'TIGER',
};
const afterWin = applyMove(winState, { from: 0, to: 2, captured: 1 })!;
assert(afterWin.winner === 'TIGER', 'tiger wins at 5 captures');

// --- Goat win: all tigers blocked ---
// Tiger at corner 0; goats at 1, 5, 6 with points beyond occupied or off-board.
// Jump 0-1-2 needs 2 empty -> put goat at 2. Jump 0-5-10 -> goat at 10. Jump 0-6-12 -> goat at 12.
const blockState: GameState = {
  ...newGame(),
  phase: 'MOVEMENT',
  goatsPlaced: 20,
  board: (() => {
    const b: (typeof s.board) = Array(25).fill(null);
    b[0] = 'TIGER';
    for (const g of [1, 5, 6, 2, 10, 12]) b[g] = 'GOAT';
    return b;
  })(),
  turn: 'GOAT',
};
// Goat makes a harmless move far away; tiger (only one on board here) is blocked -> goats win.
const afterBlock = applyMove(blockState, { from: 12, to: 13 })!;
// Wait: moving goat 12->13 unblocks jump 0-6-12! Winner should be null then.
assert(afterBlock.winner === null, 'unblocking landing square keeps game running');
const afterBlock2 = applyMove(blockState, { from: 10, to: 15 });
// moving 10->15 unblocks 0-5-10 too. Use a goat elsewhere: add goat at 20-ish. Instead move goat 2->3: unblocks 0-1-2.
// Truly blocked tiger needs no unblockable goat. Add an extra goat at 8 and move it 8->9.
const blockState2: GameState = {
  ...blockState,
  board: (() => {
    const b = blockState.board.slice();
    b[8] = 'GOAT';
    return b;
  })(),
};
const afterBlock3 = applyMove(blockState2, { from: 8, to: 9 })!;
assert(afterBlock3.winner === 'GOAT', 'goats win when all tigers immobilized');

// --- Phase transition at 20 goats ---
let g: GameState = {
  ...newGame(),
  goatsPlaced: 19,
  turn: 'GOAT',
};
const g2 = applyMove(g, { from: null, to: 12 })!;
assert(g2.phase === 'MOVEMENT' && g2.goatsPlaced === 20, 'phase flips to MOVEMENT at 20 goats');

// --- AI sanity ---
// AI as tiger should take an immediate winning capture (4 captured, goat hangable).
const aiState: GameState = { ...winState };
const aiMove = getBestMove(aiState, 'TIGER');
assert(aiMove !== null && aiMove.captured !== undefined && applyMove(aiState, aiMove!)!.winner === 'TIGER', 'AI tiger takes the winning capture');

// AI as goat should not hang a goat for free in an obvious spot: just check it returns a legal move quickly.
s = newGame();
const t0 = Date.now();
const goatMove = getBestMove(s, 'GOAT');
const elapsed = Date.now() - t0;
assert(goatMove !== null && getLegalMoves(s, 'GOAT').some((m) => m.to === goatMove!.to), 'AI goat returns a legal placement');
console.log(`AI opening move took ${elapsed}ms`);
assert(elapsed < 5000, 'AI responds in reasonable time');

// --- Full AI self-play game terminates ---
let game = newGame();
let plies = 0;
while (!game.winner && plies < 400) {
  const mv = getBestMove(game, game.turn);
  if (!mv) break;
  const nxt = applyMove(game, mv);
  if (!nxt) { console.error('AI produced illegal move', mv); failed++; break; }
  game = nxt;
  plies++;
}
console.log(`Self-play: ${plies} plies, winner=${game.winner}, captured=${game.goatsCaptured}, placed=${game.goatsPlaced}`);
assert(plies < 400 ? game.winner !== null || getLegalMoves(game, game.turn).length === 0 : true, 'self-play reaches a result or move cap');

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) throw new Error(`${failed} test(s) failed`);
