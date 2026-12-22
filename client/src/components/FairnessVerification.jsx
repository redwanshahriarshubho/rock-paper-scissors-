import { useState } from 'react';

const hexToBytes = (hex) => Uint8Array.from(hex.match(/.{2}/g).map((b) => parseInt(b, 16)));
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

// Independent HMAC-SHA256 recomputation in the browser (Web Crypto)
async function hmacHex(keyHex, message) {
  const key = await crypto.subtle.importKey('raw', hexToBytes(keyHex), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return toHex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)));
}

export default function FairnessVerification({ commitment, reveal }) {
  const [state, setState] = useState(null); // { recomputed, ok } | { error }
  const message = `${reveal.nonce}:${reveal.move}`;

  async function verify() {
    try {
      const recomputed = await hmacHex(reveal.key, message);
      setState({ recomputed, ok: recomputed === commitment });
    } catch (e) {
      setState({ error: 'Your browser could not compute the HMAC (HTTPS or localhost is required).' });
    }
  }

  const row = (label, value) => (
    <div>
      <dt className="text-sm text-indigo-300">{label}</dt>
      <dd className="font-mono text-xs break-all bg-black/30 rounded-lg px-3 py-2 mt-1">{value}</dd>
    </div>
  );

  return (
    <div className="rounded-2xl border border-white/15 bg-black/25 p-5">
      <h3 className="text-xl font-semibold mb-3">Fairness verification</h3>
      <dl className="grid gap-3">
        {row('Commitment shown before your move (HMAC-SHA256)', commitment)}
        {row('Revealed secret key', reveal.key)}
        {row('Revealed nonce', reveal.nonce)}
        {row('Revealed computer move', reveal.move)}
        {row('Message that was signed (nonce:move)', message)}
      </dl>
      <button
        onClick={verify}
        className="mt-4 rounded-lg bg-indigo-400 px-4 py-2 font-semibold text-slate-900 hover:bg-indigo-300"
      >
        Verify HMAC
      </button>
      {state?.error && <p className="mt-3 text-rose-300">{state.error}</p>}
      {state?.recomputed && (
        <div className="mt-4">
          {row('Recalculated HMAC', state.recomputed)}
          <p className={`mt-3 font-semibold ${state.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
            {state.ok
              ? 'Verification successful: the commitment matches the revealed move and nonce.'
              : 'Verification failed: the commitment does not match.'}
          </p>
        </div>
      )}
    </div>
  );
}