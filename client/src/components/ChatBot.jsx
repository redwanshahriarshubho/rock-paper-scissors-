import { useEffect, useRef, useState } from 'react';
import { post } from '../utils/api.js';

export default function ChatBot({ moves }) {
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hi! Ask me about the rules of your current game, for example which moves beat a given move.' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }); }, [messages]);

  const suggestions = [
    `What beats ${moves[0]}?`,
    `Does ${moves[1]} beat ${moves[0]}?`,
    'What is the best strategy?',
  ];

  async function send(text) {
    const q = text.trim();
    if (!q || busy) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setBusy(true);
    try {
      const { reply } = await post('/api/chat', { message: q, moves });
      setMessages((m) => [...m, { role: 'bot', text: reply }]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'bot', text: e.message }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="flex h-[480px] flex-col rounded-2xl border border-white/15 bg-black/25">
      <h2 className="border-b border-white/10 px-4 py-3 text-lg font-semibold">Help bot</h2>
      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-3" aria-live="polite">
        {messages.map((m, i) => (
          <p
            key={i}
            className={`max-w-[90%] rounded-xl px-3 py-2 text-sm ${
              m.role === 'user' ? 'ml-auto bg-indigo-400 text-slate-900' : 'bg-white/10'
            }`}
          >
            {m.text}
          </p>
        ))}
        {busy && <p className="text-sm text-indigo-300">Thinking…</p>}
        <div ref={endRef} />
      </div>
      <div className="flex flex-wrap gap-2 px-4 pb-2">
        {suggestions.map((s) => (
          <button key={s} onClick={() => send(s)} className="rounded-full border border-white/20 px-3 py-1 text-xs hover:bg-white/10">
            {s}
          </button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-white/10 p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about the rules…"
          maxLength={500}
          className="min-w-0 flex-1 rounded-lg bg-black/30 px-3 py-2 outline-none focus:ring-2 focus:ring-teal-300"
        />
        <button disabled={busy} className="rounded-lg bg-teal-300 px-4 font-semibold text-slate-900 disabled:opacity-50">Send</button>
      </form>
    </aside>
  );
}