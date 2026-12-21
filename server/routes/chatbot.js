import { Router } from 'express';
import { validateMoves, outcome, beatsOf, beatenBy, half } from '../utils/gameRules.js';

const router = Router();
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function findMentions(text, moves) {
  const found = [];
  moves.forEach((name, index) => {
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(name)}(?=$|[^\\p{L}\\p{N}])`, 'iu');
    const m = re.exec(text);
    if (m) found.push({ index, name, pos: m.index + m[1].length });
  });
  // drop names that are just part of a longer matched name
  return found
    .filter((a) => !found.some((b) => b !== a && b.name.length > a.name.length && b.pos <= a.pos && a.pos + a.name.length <= b.pos + b.name.length))
    .sort((a, b) => a.pos - b.pos);
}

// Exact answers come from the rules algorithm, never from an LLM.
export function answerFromRules(message, moves) {
  const n = moves.length;
  const t = message.toLowerCase();
  const names = (idxs) => idxs.map((i) => moves[i]).join(', ');
  const mentions = findMentions(message, moves);
  const loseRe = /\b(loses?|lost)\s+(to|against)\b|beaten by|defeated by/;
  const verbRe = /\b(beats?|defeats?|wins? against|wins? over|counters?)\b/;

  if (mentions.length >= 2 && /(beat|defeat|win|lose|lost|stronger|better)/.test(t)) {
    const [a, b] = mentions;
    const [w, l] = loseRe.test(t) ? [b, a] : [a, b];
    if (w.index === l.index) return `That's the same move, so it would be a draw.`;
    if (outcome(n, w.index, l.index) === 'win') return `Yes, ${w.name} beats ${l.name} (so ${l.name} loses to ${w.name}).`;
    return `No, ${w.name} does not beat ${l.name}. In fact, ${l.name} beats ${w.name}.`;
  }

  if (mentions.length === 1) {
    const x = mentions[0];
    const beats = `${x.name} beats: ${names(beatsOf(n, x.index))}.`;
    const beaten = `${x.name} is beaten by: ${names(beatenBy(n, x.index))}.`;
    const verb = verbRe.exec(t);
    const lose = loseRe.exec(t);
    if (verb) return verb.index > x.pos ? beats : `Moves that beat ${x.name}: ${names(beatenBy(n, x.index))}.`;
    if (lose) return lose.index > x.pos ? `${x.name} loses to: ${names(beatenBy(n, x.index))}.` : `Moves that lose to ${x.name}: ${names(beatsOf(n, x.index))}.`;
    return `${beats} ${beaten}`;
  }

  if (/strateg|best (move|way|play)|how (do|can) i win|tips?\b/.test(t)) {
    return `With ${n} moves, the best strategy is to pick each move completely at random with equal probability (1/${n} each). That is the Nash equilibrium: any pattern you follow can be exploited by an opponent. The computer also can't adapt to you, because it commits to its move with an HMAC before you choose.`;
  }

  if (/(rules|list|all moves|how many|configuration|settings|current game)/.test(t)) {
    const lines = moves.map((m, i) => `${m} beats ${names(beatsOf(n, i))}`).join('. ');
    return `Current game has ${n} moves. Each move beats exactly ${half(n)} others. ${lines}.`;
  }

  if (/(hmac|fair|verify|cheat|commit)/.test(t)) {
    return `Before you move, the computer shows an HMAC-SHA256 commitment of "<nonce>:<its move>" made with a secret key. After you move, it reveals the key, nonce and move. You can then recompute the HMAC and check it matches the commitment, which proves the computer did not change its move.`;
  }
  return null;
}

async function askLlm(message, moves) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  const n = moves.length;
  const table = moves.map((m, i) => `${m} beats ${beatsOf(n, i).map((j) => moves[j]).join(', ')}`).join('\n');
  const system = `You are the help bot of a customizable Rock-Paper-Scissors game. Current moves (in order): ${moves.join(', ')}.
Exact rules (authoritative, never contradict them):
${table}
Each move beats exactly ${half(n)} others. The computer commits to its move using HMAC-SHA256 before the player chooses, so the player can verify fairness. Answer briefly and only about this game.`;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
      max_tokens: 400,
      system,
      messages: [{ role: 'user', content: message }],
    }),
  });
  if (!r.ok) throw new Error(`LLM error ${r.status}`);
  const data = await r.json();
  return data.content?.map((c) => c.text || '').join('').trim() || null;
}

router.post('/', async (req, res) => {
  const { message, moves } = req.body || {};
  if (typeof message !== 'string' || !message.trim() || message.length > 500) {
    return res.status(400).json({ error: 'Please send a question (max 500 characters).' });
  }
  const cleaned = Array.isArray(moves) ? moves.map((m) => (typeof m === 'string' ? m.trim() : m)) : [];
  const err = validateMoves(cleaned);
  if (err) return res.status(400).json({ error: `Fix the game settings first: ${err}` });

  const exact = answerFromRules(message, cleaned);
  if (exact) return res.json({ reply: exact, source: 'rules' });
  try {
    const llm = await askLlm(message, cleaned);
    if (llm) return res.json({ reply: llm, source: 'llm' });
  } catch (e) {
    console.error(e.message);
  }
  res.json({
    reply: `I can answer questions like "What beats ${cleaned[0]}?", "Does ${cleaned[1]} beat ${cleaned[0]}?", "What is the best strategy?" or "List the rules".`,
    source: 'fallback',
  });
});

export default router;