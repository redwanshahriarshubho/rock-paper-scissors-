export const MIN_MOVES = 3;
export const MAX_MOVES = 99;
export const MAX_NAME_LENGTH = 30;

// With N (odd) moves, every move beats exactly (N-1)/2 others.
export const half = (n) => (n - 1) / 2;

// Move i beats the (N-1)/2 moves directly BEFORE it in the circle.
// With [Rock, Paper, Scissors]: Paper beats Rock, Scissors beats Paper, Rock beats Scissors.
export function outcome(n, player, computer) {
  if (player === computer) return 'draw';
  const d = (player - computer + n) % n;
  return d >= 1 && d <= half(n) ? 'win' : 'lose';
}

export const beatsOf = (n, i) => Array.from({ length: half(n) }, (_, s) => (i - (s + 1) + n) % n);
export const beatenBy = (n, i) => Array.from({ length: half(n) }, (_, s) => (i + (s + 1)) % n);

export function validateMoves(moves) {
  if (!Array.isArray(moves)) return 'Moves must be a list.';
  if (moves.length < MIN_MOVES) return `You need at least ${MIN_MOVES} moves.`;
  if (moves.length > MAX_MOVES) return `You can use at most ${MAX_MOVES} moves.`;
  if (moves.length % 2 === 0) return 'The number of moves must be odd (3, 5, 7, ...).';
  const seen = new Set();
  for (const m of moves) {
    if (typeof m !== 'string' || !m.trim()) return 'Move names cannot be empty.';
    if (m.trim().length > MAX_NAME_LENGTH) return `Move names must be ${MAX_NAME_LENGTH} characters or fewer.`;
    const k = m.trim().toLowerCase();
    if (seen.has(k)) return `Duplicate move name: "${m.trim()}".`;
    seen.add(k);
  }
  return null;
}