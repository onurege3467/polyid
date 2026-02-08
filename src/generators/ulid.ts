/**
 * ULID Generator
 * Universally Unique Lexicographically Sortable Identifier
 * 26 characters: 10 for timestamp (48 bits), 16 for randomness (80 bits)
 */

import { randomBytes } from '../utils/random';
import { now } from '../utils/time';

// Crockford's Base32 alphabet
const BASE32_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const BASE32_DECODE: Record<string, number> = {};
for (let i = 0; i < BASE32_ALPHABET.length; i++) {
  BASE32_DECODE[BASE32_ALPHABET[i]] = i;
}

// Monotonic state for same-millisecond generation
let lastTimestamp = 0;
let lastRandom: Uint8Array = new Uint8Array(10);

/**
 * Encode timestamp (48 bits) to 10 base32 characters
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Base32 encoded timestamp
 */
function encodeTimestamp(timestamp: number): string {
  // Encode 48-bit timestamp to 10 base32 characters using BigInt for precision
  let result = '';
  let value = BigInt(timestamp);
  
  for (let i = 0; i < 10; i++) {
    const idx = Number(value & BigInt(31));
    result = BASE32_ALPHABET[idx] + result;
    value = value >> BigInt(5);
  }
  
  return result;
}

/**
 * Generate a ULID
 * @param timestamp - Optional timestamp (default: now)
 * @returns ULID string (26 characters)
 */
export function generate(timestamp?: number): string {
  const ts = timestamp ?? now();
  
  const timePart = encodeTimestamp(ts);
  // 80 bits of randomness = 16 base32 characters
  const randomBytes_arr = randomBytes(10); // 80 bits
  
  // Convert 80 bits to 16 base32 characters
  let randomPart = '';
  let bits = 0;
  let value = 0;
  
  for (let i = 0; i < randomBytes_arr.length; i++) {
    value = (value << 8) | (randomBytes_arr[i] ?? 0);
    bits += 8;
    
    while (bits >= 5) {
      randomPart += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  
  // Handle remaining bits
  if (bits > 0) {
    randomPart += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  
  return timePart + randomPart;
}

/**
 * Generate monotonic ULID (guarantees sort order within same millisecond)
 * @param timestamp - Optional timestamp (default: now)
 * @returns ULID string
 */
export function generateMonotonic(timestamp?: number): string {
  const ts = timestamp ?? now();
  
  if (ts > lastTimestamp) {
    // New timestamp, generate fresh random
    lastTimestamp = ts;
    lastRandom = randomBytes(10);
  } else if (ts === lastTimestamp) {
    // Same timestamp, increment random part
    let carry = 1;
    for (let i = 9; i >= 0 && carry; i--) {
      const sum = (lastRandom[i] ?? 0) + carry;
      lastRandom[i] = sum & 0xff;
      carry = sum >>> 8;
    }
  } else {
    // Clock moved backwards, use fresh timestamp
    lastTimestamp = now();
    lastRandom = randomBytes(10);
  }
  
  const timePart = encodeTimestamp(lastTimestamp);
  
  // Convert 80 bits to 16 base32 characters
  let randomPart = '';
  let bits = 0;
  let value = 0;
  
  for (let i = 0; i < lastRandom.length; i++) {
    value = (value << 8) | (lastRandom[i] ?? 0);
    bits += 8;
    
    while (bits >= 5) {
      randomPart += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  
  // Handle remaining bits
  if (bits > 0) {
    randomPart += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  
  return timePart + randomPart;
}

/**
 * Decode ULID to components
 * @param ulid - ULID string
 * @returns Decoded components
 */
export function decode(ulid: string): { timestamp: number; random: string } {
  if (!validate(ulid)) {
    throw new Error('Invalid ULID format');
  }
  
  const timePart = ulid.slice(0, 10);
  const randomPart = ulid.slice(10);
  
  // Decode timestamp
  let timestamp = 0;
  for (let i = 0; i < 10; i++) {
    const char = timePart[i].toUpperCase();
    const value = BASE32_DECODE[char];
    if (value === undefined) {
      throw new Error(`Invalid character in ULID: ${char}`);
    }
    timestamp = timestamp * 32 + value;
  }
  
  return {
    timestamp,
    random: randomPart,
  };
}

/**
 * Validate ULID format
 * @param ulid - ULID string to validate
 * @returns True if valid
 */
export function validate(ulid: string): boolean {
  if (ulid.length !== 26) return false;
  
  // Check all characters are valid base32
  for (let i = 0; i < ulid.length; i++) {
    const char = ulid[i].toUpperCase();
    if (BASE32_DECODE[char] === undefined) {
      return false;
    }
  }
  
  // First character must be <= 7 (timestamp is 48 bits)
  const firstChar = ulid[0].toUpperCase();
  return firstChar <= '7';
}

/**
 * Extract timestamp from ULID
 * @param ulid - ULID string
 * @returns Unix timestamp in milliseconds
 */
export function getTimestamp(ulid: string): number {
  const decoded = decode(ulid);
  return decoded.timestamp;
}

/**
 * Compare two ULIDs for sorting
 * @param a - First ULID
 * @param b - Second ULID
 * @returns -1 if a < b, 0 if equal, 1 if a > b
 */
export function compare(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/**
 * Reset monotonic state (for testing)
 */
export function resetMonotonic(): void {
  lastTimestamp = 0;
  lastRandom = new Uint8Array(10);
}
