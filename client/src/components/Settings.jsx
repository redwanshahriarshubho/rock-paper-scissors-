import { useRef, useState } from 'react';
import { generateMoveName, emojiFor } from '../utils/moveGenerator.js';
import { DEFAULT_MOVES, MAX_MOVES, MAX_NAME_LENGTH, MIN_MOVES, validateMoves } from '../utils/gameRules.js';

export default function Settings({ moves, onSave }) {
  const counter = useRef(0);
  const mk = (name) => ({ id: ++counter.current, name });
  const [items, setItems] = useState(() => moves.map(mk));
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const names = items.map((i) => i.name);
  const error = validateMoves(names);
  const dupes = new Set(
    names.map((n) => n.trim().toLowerCase()).filter((n, i, a) => n && a.indexOf(n) !== i)
  );
  const fieldError = (name) =>
    !name.trim() ? 'Required' : name.trim().length > MAX_NAME_LENGTH ? 'Too long' : dupes.has(name.trim().toLowerCase()) ? 'Duplicate' : '';

  const add = () => items.length < MAX_MOVES && setItems([...items, mk(generateMoveName(names))]);
  const remove = (id) => items.length > MIN_MOVES && setItems(items.filter((i) => i.id !== id));
  const rename = (id, name) => setItems(items.map((i) => (i.id === id ? { ...i, name } : i)));
  const move = (from, to) => {
    if (from === null || to === null || from === to || to < 0 || to >= items.length) return;
    const next = [...items];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    setItems(next);
  };
  const reset = () => setItems(DEFAULT_MOVES.map(mk));

  return (
    <div className="grid gap-5">
      <div>
        <h2 className="text-2xl font-semibold">Settings</h2>
        <p className="text-indigo-200 mt-1">
          Add, rename, remove and drag moves to reorder them. Each move beats the {Math.max(0, (items.length - 1) / 2)} moves before it
          in the list (the order decides the rules). The total must be odd.
        </p>
      </div>

      <ul className="grid gap-2">
        {items.map((it, idx) => {
          const fe = fieldError(it.name);
          return (
            <li
              key={it.id}
              draggable
              onDragStart={() => setDragFrom(idx)}
              onDragOver={(e) => { e.preventDefault(); setDragOver(idx); }}
              onDrop={() => { move(dragFrom, idx); setDragFrom(null); setDragOver(null); }}
              onDragEnd={() => { setDragFrom(null); setDragOver(null); }}
              className={`flex items-center gap-3 rounded-xl border bg-white/5 px-3 py-2 ${
                dragOver === idx && dragFrom !== null ? 'border-teal-300' : 'border-white/15'
              } ${dragFrom === idx ? 'opacity-40' : ''}`}
            >
              <span className="cursor-grab select-none text-xl text-indigo-300" title="Drag to reorder" aria-hidden>⠿</span>
              <span className="text-2xl" aria-hidden>{emojiFor(it.name || '?')}</span>
              <input
                value={it.name}
                onChange={(e) => rename(it.id, e.target.value)}
                aria-label={`Move ${idx + 1} name`}
                className="min-w-0 flex-1 rounded-lg bg-black/30 px-3 py-2 outline-none focus:ring-2 focus:ring-teal-300"
              />
              {fe && <span className="text-sm text-rose-300">{fe}</span>}
              <button onClick={() => move(idx, idx - 1)} disabled={idx === 0} aria-label="Move up" className="px-2 disabled:opacity-30">▲</button>
              <button onClick={() => move(idx, idx + 1)} disabled={idx === items.length - 1} aria-label="Move down" className="px-2 disabled:opacity-30">▼</button>
              <button
                onClick={() => remove(it.id)}
                disabled={items.length <= MIN_MOVES}
                aria-label={`Delete ${it.name}`}
                className="rounded-lg px-3 py-1 text-rose-300 hover:bg-rose-400/15 disabled:opacity-30"
              >
                Delete
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={add} className="rounded-lg bg-indigo-400 px-4 py-2 font-semibold text-slate-900 hover:bg-indigo-300">
          Add move
        </button>
        <button onClick={reset} className="rounded-lg border border-white/20 px-4 py-2 hover:bg-white/10">
          Reset to default
        </button>
        <button
          onClick={() => onSave(names.map((n) => n.trim()))}
          disabled={!!error}
          className="ml-auto rounded-lg bg-teal-300 px-5 py-2 font-bold text-slate-900 hover:bg-teal-200 disabled:opacity-40"
        >
          Save and play
        </button>
      </div>
      {error && <p className="text-amber-300">{error}</p>}
    </div>
  );
}