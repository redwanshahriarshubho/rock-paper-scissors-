import { useCallback, useEffect, useState } from 'react';
import MoveCard from './MoveCard.jsx';
import GameResult from './GameResult.jsx';
import FairnessVerification from './FairnessVerification.jsx';
import { post } from '../utils/api.js';
import { validateMoves } from '../utils/gameRules.js';

export default function Game({ moves, onOpenSettings }) {
  const [round, setRound] = useState(null); // { gameId, commitment }
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const invalid = validateMoves(moves);

  const startRound = useCallback(async () => {
    setResult(null);
    setRound(null);
    setError('');
    if (validateMoves(moves)) return;
    try {
      setRound(await post('/api/game/start', { moves }));
    } catch (e) {
      setError(e.message);
    }
  }, [moves]);

  useEffect(() => { startRound(); }, [startRound]);

  async function play(index) {
    if (!round || result || loading) return;
    setLoading(true);
    try {
      setResult(await post('/api/game/play', { gameId: round.gameId, playerIndex: index }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (invalid) {
    return (
      <div className="rounded-2xl border border-amber-300/40 bg-amber-300/10 p-6">
        <p className="mb-3">{invalid}</p>
        <button onClick={onOpenSettings} className="rounded-lg bg-amber-300 px-4 py-2 font-semibold text-slate-900">
          Open settings
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="rounded-2xl border border-white/15 bg-black/25 p-5">
        <p className="text-sm text-indigo-300">Computer's commitment (HMAC-SHA256), locked in before you move</p>
        <p className="font-mono text-xs break-all mt-1">{round ? round.commitment : 'Generating…'}</p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/50 bg-rose-400/10 p-4">
          <p>{error}</p>
          <button onClick={startRound} className="mt-2 underline">Start a new round</button>
        </div>
      )}

      {!result ? (
        <div>
          <h2 className="text-xl font-semibold mb-3">Choose your move</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3">
            {moves.map((m, i) => (
              <MoveCard key={m} name={m} onClick={() => play(i)} disabled={!round || loading} />
            ))}
          </div>
        </div>
      ) : (
        <>
          <GameResult playerMove={result.playerMove} computerMove={result.computerMove} result={result.result} />
          <FairnessVerification commitment={result.commitment} reveal={result.reveal} />
          <button
            onClick={startRound}
            className="justify-self-center rounded-xl bg-teal-300 px-6 py-3 text-lg font-bold text-slate-900 hover:bg-teal-200"
          >
            Play again
          </button>
        </>
      )}
    </div>
  );
}