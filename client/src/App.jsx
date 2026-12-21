import { useEffect, useState } from 'react';
import Game from './components/Game.jsx';
import Settings from './components/Settings.jsx';
import ChatBot from './components/ChatBot.jsx';
import { DEFAULT_MOVES, validateMoves } from './utils/gameRules.js';

function loadMoves() {
  try {
    const saved = JSON.parse(localStorage.getItem('rps-moves'));
    if (saved && !validateMoves(saved)) return saved;
  } catch { /* ignore */ }
  return DEFAULT_MOVES;
}

export default function App() {
  const [moves, setMoves] = useState(loadMoves);
  const [page, setPage] = useState('game');

  useEffect(() => {
    try { localStorage.setItem('rps-moves', JSON.stringify(moves)); } catch { /* ignore */ }
  }, [moves]);

  const tab = (id, label) => (
    <button
      onClick={() => setPage(id)}
      className={`px-4 py-2 rounded-lg font-semibold transition ${
        page === id ? 'bg-teal-300 text-slate-900' : 'text-indigo-200 hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Rock Paper Scissors+</h1>
        <nav className="flex gap-2 bg-black/25 p-1 rounded-xl">
          {tab('game', 'Play')}
          {tab('settings', 'Settings')}
        </nav>
      </header>

      <main className="grid gap-6 lg:grid-cols-[1fr_340px] items-start">
        <section>
          {page === 'game' ? (
            <Game moves={moves} onOpenSettings={() => setPage('settings')} />
          ) : (
            <Settings
              moves={moves}
              onSave={(m) => { setMoves(m); setPage('game'); }}
            />
          )}
        </section>
        <ChatBot moves={moves} />
      </main>
    </div>
  );
}