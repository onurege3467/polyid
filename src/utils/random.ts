/**
 * Cryptographically Secure Pseudo-Random Number Generator (CSPRNG)
 * Works in both Node.js and browser environments
 */

/**
 * Generate cryptographically secure random bytes
 * @param size - Number of bytes to generate
 * @returns Uint8Array of random bytes
 */
export function randomBytes(size: number): Uint8Array {
  if (typeof size !== 'number' || size < 0 || !Number.isInteger(size)) {
    throw new Error('Size must be a non-negative integer');
  }

  // Node.js environment
  if (typeof process !== 'undefined' && process.versions?.node) {
    const crypto = require('crypto');
    return new Uint8Array(crypto.randomBytes(size));
  }

  // Browser environment
  if (typeof globalThis !== 'undefined' && globalThis.crypto) {
    return globalThis.crypto.getRandomValues(new Uint8Array(size));
  }

  // Fallback (not cryptographically secure - should not be used in production)
  const bytes = new Uint8Array(size);
  for (let i = 0; i < size; i++) {
    bytes[i] = Math.floor(Math.random() * 256);
  }
  return bytes;
}

/**
 * Generate a random integer in range [0, max)
 * @param max - Exclusive maximum value
 * @returns Random integer
 */
export function randomInt(max: number): number {
  if (max <= 0 || !Number.isInteger(max)) {
    throw new Error('Max must be a positive integer');
  }

  const bytes = randomBytes(4);
  const value = (bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3];
  return Math.abs(value) % max;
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
  const bytes = randomBytes(array.length);
  for (let i = 0; i < array.length; i++) {
    array[i] = alphabet.charCodeAt(bytes[i] % len);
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
  const chars = new Uint8Array(length);
  fillRandom(chars, alphabet);
  return String.fromCharCode(...chars);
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
