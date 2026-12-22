import { emojiFor } from '../utils/moveGenerator.js';

export default function MoveCard({ name, onClick, disabled, highlight = '', big = false }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      disabled={onClick ? disabled : undefined}
      className={`flex flex-col items-center justify-center gap-1 rounded-2xl border bg-white/5 px-3 py-4 text-center transition
        ${onClick ? 'hover:bg-white/15 hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 cursor-pointer' : ''}
        ${highlight || 'border-white/15'} ${big ? 'min-w-40 py-6' : ''}`}
    >
      <span className={big ? 'text-6xl' : 'text-4xl'} aria-hidden>{emojiFor(name)}</span>
      <span className="font-semibold break-words max-w-full">{name}</span>
    </Tag>
  );
}