/**
 * Token and Secret Generators
 * API keys, secrets, passwords, and other secure strings
 */

import { randomBytes, randomInt, randomString } from '../utils/random';
import { WORDLIST } from './wordlist';

// Default lengths
// Defaults target >= 256 bits for machine secrets (>= 128 bits against Grover-style quantum search)
const DEFAULT_TOKEN_LENGTH = 43; // 43 x 6 bits (URL-safe) = 258 bits
const DEFAULT_API_KEY_LENGTH = 43; // 43 x 5.95 bits (alphanumeric) = 256 bits
const DEFAULT_SECRET_LENGTH = 64; // 64 x 6.46 bits = 413 bits
const DEFAULT_PASSWORD_LENGTH = 22; // 22 x 6.46 bits = 142 bits

// Minimum strength; shorter requests throw unless { allowWeak: true }
export const MIN_SECRET_BITS = 128;
export const MIN_PASSWORD_BITS = 64;

export interface StrengthOptions {
  /** Allow output below the minimum strength (e.g. for legacy formats) */
  allowWeak?: boolean;
}

function assertStrength(name: string, length: number, charsetSize: number, minBits: number, opts?: StrengthOptions): void {
  const bits = length * Math.log2(charsetSize);
  if (!opts?.allowWeak && bits < minBits) {
    const need = Math.ceil(minBits / Math.log2(charsetSize));
    throw new Error(`${name}: ${length} chars = ${bits.toFixed(0)} bits, below the ${minBits}-bit minimum. Use >= ${need} chars or pass { allowWeak: true }.`);
  }
}

// Character sets
const ALPHANUMERIC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const ALPHANUMERIC_WITH_SYMBOLS = ALPHANUMERIC + '!@#$%^&*()_+-=[]{}|;:,.<>?';
const URL_SAFE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const NUMERIC = '0123456789';
const ALPHABETIC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const SAFE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz'; // No 0, O, 1, I, l

// Pronounceable patterns
const CONSONANTS = 'bcdfghjklmnpqrstvwxz';
const VOWELS = 'aeiouy';


/**
 * Generate random string from charset
 * @param length - Length of string
 * @param charset - Character set to use
 * @returns Random string
 */
function generateFromCharset(length: number, charset: string): string {
  return randomString(length, charset);
}

/**
 * Generate API token
 * @param length - Length of token (default: 43 = 258 bits)
 * @returns Token string
 */
export function token(length = DEFAULT_TOKEN_LENGTH, opts?: StrengthOptions): string {
  assertStrength('token', length, URL_SAFE.length, MIN_SECRET_BITS, opts);
  return generateFromCharset(length, URL_SAFE);
}

/**
 * Generate secret key
 * @param length - Length of secret (default: 64)
 * @returns Secret string
 */
export function secret(length = DEFAULT_SECRET_LENGTH, opts?: StrengthOptions): string {
  assertStrength('secret', length, ALPHANUMERIC_WITH_SYMBOLS.length, MIN_SECRET_BITS, opts);
  return generateFromCharset(length, ALPHANUMERIC_WITH_SYMBOLS);
}

/**
 * Generate password
 * @param length - Length of password (default: 22 = 142 bits)
 * @returns Password string
 */
export function password(length = DEFAULT_PASSWORD_LENGTH, opts?: StrengthOptions): string {
  assertStrength('password', length, ALPHANUMERIC_WITH_SYMBOLS.length, MIN_PASSWORD_BITS, opts);
  // Ensure at least one of each: uppercase, lowercase, number, symbol
  const minLength = 8;
  const len = Math.max(minLength, length);
  
  let result = '';
  result += generateFromCharset(1, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  result += generateFromCharset(1, 'abcdefghijklmnopqrstuvwxyz');
  result += generateFromCharset(1, '0123456789');
  result += generateFromCharset(1, '!@#$%^&*');
  result += generateFromCharset(len - 4, ALPHANUMERIC_WITH_SYMBOLS);
  
  // Shuffle
  return shuffleString(result);
}

/**
 * Generate pronounceable password
 * @param length - Length of password (default: 8)
 * @returns Pronounceable string
 */
export function pronounceable(length = 8): string {
  let result = '';
  let useConsonant = true;
  
  while (result.length < length) {
    const charset = useConsonant ? CONSONANTS : VOWELS;
    result += generateFromCharset(1, charset);
    useConsonant = !useConsonant;
  }
  
  return result.slice(0, length);
}

/**
 * Generate memorable passphrase
 * @param words - Number of words (default: 6 = 66 bits of entropy; use 8+ for 88+ bits)
 * @param separator - Word separator (default: '-')
 * @returns Memorable string
 */
export function memorable(words = 6, separator = '-'): string {
  const selected: string[] = [];
  
  for (let i = 0; i < words; i++) {
    selected.push(WORDLIST[randomInt(WORDLIST.length)]);
  }
  
  return selected.join(separator);
}

/**
 * Generate numeric code
 * @param length - Length of code (default: 6)
 * @returns Numeric string
 */
export function numeric(length = 6): string {
  return generateFromCharset(length, NUMERIC);
}

/**
 * Generate alphabetic code
 * @param length - Length of code (default: 8)
 * @returns Alphabetic string
 */
export function alphabetic(length = 8): string {
  return generateFromCharset(length, ALPHABETIC);
}

/**
 * Generate safe code (no confusing characters)
 * @param length - Length of code (default: 8)
 * @returns Safe string
 */
export function safe(length = 8): string {
  return generateFromCharset(length, SAFE_CHARS);
}

/**
 * Generate API key with prefix
 * @param prefix - Key prefix (e.g., 'sk', 'pk')
 * @param length - Length of key
 * @returns API key string
 */
export function apiKey(prefix: string, length = DEFAULT_API_KEY_LENGTH, opts?: StrengthOptions): string {
  assertStrength('apiKey', length, ALPHANUMERIC.length, MIN_SECRET_BITS, opts);
  const key = generateFromCharset(length, ALPHANUMERIC);
  return `${prefix}_${key}`;
}

/**
 * Generate UUID-like token
 * @returns UUID-like token
 */
export function uuidLike(): string {
  const bytes = randomBytes(16);
  const hex = Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join('-');
}

/**
 * Shuffle string characters
 * @param str - String to shuffle
 * @returns Shuffled string
 */
function shuffleString(str: string): string {
  const arr = str.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join('');
}

/**
 * Calculate entropy of generated token
 * @param length - Token length
 * @param charset - Character set size
 * @returns Entropy in bits
 */
export function entropy(length: number, charset: number): number {
  return length * Math.log2(charset);
}

/**
 * Validate token format
 * @param token - Token to validate
 * @param length - Expected length
 * @param charset - Expected charset
 * @returns True if valid
 */
export function validateToken(
  token: string,
  length?: number,
  charset?: string
): boolean {
  if (length !== undefined && token.length !== length) {
    return false;
  }
  
  if (charset) {
    const charSet = new Set(charset);
    return token.split('').every(c => charSet.has(c));
  }
  
  return true;
}

// Export character sets for reference
export {
  ALPHANUMERIC,
  ALPHANUMERIC_WITH_SYMBOLS,
  URL_SAFE,
  NUMERIC,
  ALPHABETIC,
  SAFE_CHARS,
};
