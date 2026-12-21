import crypto from 'crypto';

// 256-bit secret key, hex encoded. Generated per round, revealed only AFTER the player moves.
export const generateKey = () => crypto.randomBytes(32).toString('hex');

// 128-bit cryptographically secure nonce, hex encoded.
export const generateNonce = () => crypto.randomBytes(16).toString('hex');

// Message that is committed to: "<nonce>:<move name>"
export const buildMessage = (nonce, moveName) => `${nonce}:${moveName}`;

export const computeHmac = (keyHex, message) =>
  crypto.createHmac('sha256', Buffer.from(keyHex, 'hex')).update(message).digest('hex');

// Uniform, unbiased random index
export const secureRandomIndex = (n) => crypto.randomInt(0, n);