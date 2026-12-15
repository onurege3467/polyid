/**
 * Cryptographically Secure Pseudo-Random Number Generator (CSPRNG)
 * Works in both Node.js and browser environments
 */

/**
 * Generate cryptographically secure random bytes
 * @param size - Number of bytes to generate
 * @returns Uint8Array of random bytes
 */
// Pooled CSPRNG: one syscall fills a large buffer, many small requests are served from it.
const POOL_SIZE = 16 * 1024;
type Filler = (buf: Uint8Array) => void;
let filler: Filler | null = null;
let pool: Uint8Array | null = null;
let poolOffset = POOL_SIZE;

function getFiller(): Filler {
  if (filler) return filler;
  const g = globalThis as { crypto?: { getRandomValues?: (b: Uint8Array) => Uint8Array } };
  if (g.crypto?.getRandomValues) {
    // getRandomValues is limited to 65536 bytes per call
    filler = (b) => { for (let i = 0; i < b.length; i += 65536) g.crypto!.getRandomValues!(b.subarray(i, i + 65536)); };
  } else if (typeof process !== 'undefined' && process.versions?.node) {
    const c = require('crypto');
    filler = (b) => c.randomFillSync(b);
  } else {
    throw new Error('polyid: no cryptographically secure random source (crypto.getRandomValues) available');
  }
  return filler;
}

export function randomBytes(size: number): Uint8Array {
  if (typeof size !== 'number' || size < 0 || !Number.isInteger(size)) {
    throw new Error('Size must be a non-negative integer');
  }
  if (size > POOL_SIZE >> 2) {
    const out = new Uint8Array(size);
    getFiller()(out);
    return out;
  }
  if (!pool) pool = new Uint8Array(POOL_SIZE);
  if (poolOffset + size > POOL_SIZE) {
    getFiller()(pool);
    poolOffset = 0;
  }
  // slice() copies so callers may freely mutate/keep the result
  return pool.slice(poolOffset, (poolOffset += size));
}

/**
 * Generate a random integer in range [0, max)
 * @param max - Exclusive maximum value
 * @returns Random integer
 */
export function randomInt(max: number): number {
  if (max <= 0 || !Number.isInteger(max) || max > 0x100000000) {
    throw new Error('Max must be a positive integer <= 2^32');
  }
  // Rejection sampling: discard values in the final partial range to avoid modulo bias
  const limit = 0x100000000 - (0x100000000 % max);
  while (true) {
    const b = randomBytes(4);
    const v = ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
    if (v < limit) return v % max;
  }
}

/**
 * Generate a random integer in range [min, max)
 * @param min - Inclusive minimum value
 * @param max - Exclusive maximum value
 * @returns Random integer
 */
export function randomIntRange(min: number, max: number): number {
  if (min >= max) {
    throw new Error('Min must be less than max');
  }
  return min + randomInt(max - min);
}

/**
 * Fill an array with random values from the given alphabet
 * @param array - Array to fill
 * @param alphabet - String of characters to choose from
 */
export function fillRandom(array: Uint8Array | number[], alphabet: string): void {
  const len = alphabet.length;
  if (len < 1 || len > 256) throw new Error('Alphabet length must be 1..256');
  // Mask to the smallest power of two >= len, reject out-of-range bytes (no modulo bias)
  const mask = (2 << (31 - Math.clz32((len - 1) | 1))) - 1;
  const step = Math.ceil((1.6 * mask * array.length) / len) || 1;
  let i = 0;
  while (i < array.length) {
    const bytes = randomBytes(step);
    for (let j = 0; j < step && i < array.length; j++) {
      const k = bytes[j] & mask;
      if (k < len) array[i++] = alphabet.charCodeAt(k);
    }
  }
}

/**
 * Generate a random string from the given alphabet
 * @param length - Length of string to generate
 * @param alphabet - String of characters to choose from
 * @returns Random string
 */
export function randomString(length: number, alphabet: string): string {
  if (length <= 0) return '';
  const len = alphabet.length;
  if (len < 1) throw new Error('Alphabet must not be empty');
  if (len > 256) {
    let out = '';
    for (let i = 0; i < length; i++) out += alphabet[randomInt(len)];
    return out;
  }
  // Mask + rejection sampling (no modulo bias); works for any characters in the alphabet
  const mask = (2 << (31 - Math.clz32((len - 1) | 1))) - 1;
  const step = Math.ceil((1.6 * mask * length) / len) || 1;
  let out = '';
  while (true) {
    const bytes = randomBytes(step);
    for (let j = 0; j < step; j++) {
      const k = bytes[j] & mask;
      if (k < len) {
        out += alphabet[k];
        if (out.length === length) return out;
      }
    }
  }
}

/**
 * Generate a UUID-like random string (for internal use)
 * @returns 16 random bytes as Uint8Array
 */
export function uuidRandomBytes(): Uint8Array {
  const bytes = randomBytes(16);
  // Set version (4) and variant bits per RFC 4122
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return bytes;
}

/**
 * Node/worker ID for distributed generators (snowflake, sonyflake, discordflake).
 * Reads POLYID_NODE_ID from the environment when set; otherwise picks a random ID.
 * Set it per process/instance in multi-node deployments to rule out collisions.
 * @param max - Inclusive maximum ID
 */
export function defaultNodeId(max: number): number {
  const raw = typeof process !== 'undefined' ? process.env?.POLYID_NODE_ID : undefined;
  if (raw !== undefined && raw !== '') {
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > max) {
      throw new Error(`POLYID_NODE_ID must be an integer between 0 and ${max}, got "${raw}"`);
    }
    return n;
  }
  return randomInt(max + 1);
}
