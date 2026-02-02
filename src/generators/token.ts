/**
 * Token and Secret Generators
 * API keys, secrets, passwords, and other secure strings
 */

import { randomBytes, randomInt } from '../utils/random';

// Default lengths
const DEFAULT_TOKEN_LENGTH = 32;
const DEFAULT_SECRET_LENGTH = 64;
const DEFAULT_PASSWORD_LENGTH = 16;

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

// Word list for memorable passwords
const WORDS = [
  'apple', 'banana', 'cherry', 'date', 'elderberry', 'fig', 'grape', 'honeydew',
  'kiwi', 'lemon', 'mango', 'nectarine', 'orange', 'papaya', 'quince', 'raspberry',
  'strawberry', 'tangerine', 'ugli', 'vanilla', 'watermelon', 'xigua', 'yam', 'zucchini',
  'red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'brown', 'black', 'white',
  'happy', 'sad', 'angry', 'calm', 'brave', 'clever', 'dizzy', 'eager', 'fancy', 'gentle',
  'house', 'tree', 'car', 'bike', 'book', 'phone', 'computer', 'chair', 'table', 'door',
  'river', 'mountain', 'ocean', 'forest', 'desert', 'island', 'valley', 'canyon', 'lake',
  'dog', 'cat', 'bird', 'fish', 'horse', 'rabbit', 'mouse', 'lion', 'tiger', 'bear',
  'sun', 'moon', 'star', 'cloud', 'rain', 'snow', 'wind', 'storm', 'fog', 'ice',
  'quick', 'lazy', 'sleepy', 'noisy', 'hungry', 'thirsty', 'warm', 'cool', 'hot', 'cold',
  'jump', 'run', 'walk', 'swim', 'fly', 'dance', 'sing', 'read', 'write', 'think',
  'big', 'small', 'tall', 'short', 'long', 'wide', 'narrow', 'deep', 'shallow', 'round',
  'fast', 'slow', 'old', 'new', 'good', 'bad', 'best', 'worst', 'first', 'last',
];

/**
 * Generate random string from charset
 * @param length - Length of string
 * @param charset - Character set to use
 * @returns Random string
 */
function generateFromCharset(length: number, charset: string): string {
  const bytes = randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += charset[bytes[i] % charset.length];
  }
  return result;
}

/**
 * Generate API token
 * @param length - Length of token (default: 32)
 * @returns Token string
 */
export function token(length = DEFAULT_TOKEN_LENGTH): string {
  return generateFromCharset(length, URL_SAFE);
}

/**
 * Generate secret key
 * @param length - Length of secret (default: 64)
 * @returns Secret string
 */
export function secret(length = DEFAULT_SECRET_LENGTH): string {
  return generateFromCharset(length, ALPHANUMERIC_WITH_SYMBOLS);
}

/**
 * Generate password
 * @param length - Length of password (default: 16)
 * @returns Password string
 */
export function password(length = DEFAULT_PASSWORD_LENGTH): string {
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
 * @param words - Number of words (default: 4)
 * @param separator - Word separator (default: '-')
 * @returns Memorable string
 */
export function memorable(words = 4, separator = '-'): string {
  const selected: string[] = [];
  
  for (let i = 0; i < words; i++) {
    const index = randomInt(WORDS.length);
    selected.push(WORDS[index]);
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
export function apiKey(prefix: string, length = 32): string {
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
