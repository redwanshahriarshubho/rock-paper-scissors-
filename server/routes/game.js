import { Router } from 'express';
import crypto from 'crypto';
import { generateKey, generateNonce, buildMessage, computeHmac, secureRandomIndex } from '../utils/hmac.js';
import { validateMoves, outcome } from '../utils/gameRules.js';

const router = Router();
const sessions = new Map(); // gameId -> secret round data (memory only, no database)
const TTL_MS = 30 * 60 * 1000;
const MAX_SESSIONS = 5000;

setInterval(() => {
  const now = Date.now();
  for (const [id, s] of sessions) if (now - s.createdAt > TTL_MS) sessions.delete(id);
}, 60 * 1000).unref();

// 1) Computer picks a move, creates key + nonce, and sends ONLY the commitment.
router.post('/start', (req, res) => {
  const moves = (req.body?.moves || []).map((m) => (typeof m === 'string' ? m.trim() : m));
  const error = validateMoves(moves);
  if (error) return res.status(400).json({ error });
  if (sessions.size >= MAX_SESSIONS) sessions.delete(sessions.keys().next().value);

  const computerIndex = secureRandomIndex(moves.length);
  const key = generateKey();
  const nonce = generateNonce();
  const commitment = computeHmac(key, buildMessage(nonce, moves[computerIndex]));

  const gameId = crypto.randomUUID();
  sessions.set(gameId, { moves, computerIndex, key, nonce, commitment, createdAt: Date.now() });
  res.json({ gameId, commitment, algorithm: 'HMAC-SHA256' });
});

// 2) Player has moved -> reveal key, nonce and the computer's move.
router.post('/play', (req, res) => {
  const { gameId, playerIndex } = req.body || {};
  const s = sessions.get(gameId);
  if (!s) return res.status(404).json({ error: 'Round expired or not found. Start a new round.' });
  if (!Number.isInteger(playerIndex) || playerIndex < 0 || playerIndex >= s.moves.length) {
    return res.status(400).json({ error: 'Invalid move.' });
  }
  sessions.delete(gameId); // one play per commitment

  res.json({
    computerIndex: s.computerIndex,
    computerMove: s.moves[s.computerIndex],
    playerMove: s.moves[playerIndex],
    result: outcome(s.moves.length, playerIndex, s.computerIndex),
    reveal: { key: s.key, nonce: s.nonce, move: s.moves[s.computerIndex] },
    commitment: s.commitment,
  });
});

export default router;