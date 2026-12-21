const NAMES = [
  'Osiris', 'Fire', 'Borg', 'Dragon', 'Thunder', 'Phoenix', 'Water', 'Lightning', 'Kraken', 'Titan',
  'Shadow', 'Storm', 'Hydra', 'Griffin', 'Cyclops', 'Vortex', 'Sphinx', 'Wizard', 'Samurai', 'Ninja',
  'Viking', 'Comet', 'Glacier', 'Volcano', 'Ember', 'Tornado', 'Anubis', 'Zeus', 'Medusa', 'Golem',
  'Valkyrie', 'Leviathan', 'Banshee', 'Pegasus', 'Minotaur', 'Cobra', 'Falcon', 'Wolf', 'Tiger', 'Eclipse',
];
const ADJECTIVES = ['Iron', 'Crimson', 'Silent', 'Golden', 'Frost', 'Ancient', 'Savage', 'Cosmic', 'Neon', 'Royal'];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function generateMoveName(existing) {
  const taken = new Set(existing.map((n) => n.trim().toLowerCase()));
  const free = NAMES.filter((n) => !taken.has(n.toLowerCase()));
  if (free.length) return pick(free);
  for (let i = 0; i < 300; i++) {
    const name = `${pick(ADJECTIVES)} ${pick(NAMES)}`;
    if (!taken.has(name.toLowerCase())) return name;
  }
  return `${pick(ADJECTIVES)} ${pick(NAMES)} ${existing.length + 1}`;
}

const EMOJI = ['🔥', '💧', '⚡', '🐉', '🌪️', '🦅', '👁️', '🗡️', '🌋', '❄️', '🐺', '🐍', '🦂', '🌙', '☀️', '💎', '🛡️', '🏹', '🦁', '🌊', '🪐', '🧿', '👑', '🪓'];
const KNOWN = { rock: '✊', paper: '✋', scissors: '✌️' };

export function emojiFor(name) {
  const k = name.trim().toLowerCase();
  if (KNOWN[k]) return KNOWN[k];
  let h = 0;
  for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return EMOJI[h % EMOJI.length];
}