/**
 * Short ID Generator
 * Short, URL-friendly unique IDs (7-8 characters by default)
 */

import { randomBytes } from '../utils/random';

// Default alphabet: URL-safe characters
const DEFAULT_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DEFAULT_LENGTH = 7;

/**
 * Generate a short ID
 * @param length - Length of ID (default: 7)
 * @param alphabet - Custom alphabet (default: alphanumeric)
 * @returns Short ID string
 */
export function generate(length = DEFAULT_LENGTH, alphabet = DEFAULT_ALPHABET): string {
  if (length < 1) return '';
  if (alphabet.length < 2) throw new Error('Alphabet must have at least 2 characters');
  
  const bytes = randomBytes(length);
  let id = '';
  
  for (let i = 0; i < length; i++) {
    id += alphabet[bytes[i] % alphabet.length];
  }
  
  return id;
}

/**
 * Generate short ID with reduced ambiguity
 * Excludes: 0, O, 1, I, l
 * @param length - Length of ID
 * @returns Unambiguous short ID
 */
export function generateSafe(length = DEFAULT_LENGTH): string {
  const safeAlphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  return generate(length, safeAlphabet);
}

/**
 * Generate short ID with only lowercase letters
 * @param length - Length of ID
 * @returns Lowercase short ID
 */
export function generateLowercase(length = DEFAULT_LENGTH): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return generate(length, alphabet);
}

/**
 * Generate short ID with only uppercase letters
 * @param length - Length of ID
 * @returns Uppercase short ID
 */
export function generateUppercase(length = DEFAULT_LENGTH): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return generate(length, alphabet);
}

/**
 * Validate short ID format
 * @param id - ID to validate
 * @param length - Expected length (optional)
 * @param alphabet - Expected alphabet (optional)
 * @returns True if valid
 */
export function validate(
  id: string,
  length?: number,
  alphabet?: string
): boolean {
  if (length !== undefined && id.length !== length) {
    return false;
  }
  
  const chars = alphabet ?? DEFAULT_ALPHABET;
  const charSet = new Set(chars);
  
  for (const char of id) {
    if (!charSet.has(char)) {
      return false;
    }
  }
  
  return true;
}

/**
 * Generate a batch of unique short IDs
 * @param count - Number of IDs to generate
 * @param length - Length of each ID
 * @param alphabet - Custom alphabet
 * @returns Array of unique IDs
 */
export function generateBatch(
  count: number,
  length = DEFAULT_LENGTH,
  alphabet = DEFAULT_ALPHABET
): string[] {
  const ids = new Set<string>();
  
  // Safety limit to prevent infinite loops
  const maxAttempts = count * 100;
  let attempts = 0;
  
  while (ids.size < count && attempts < maxAttempts) {
    ids.add(generate(length, alphabet));
    attempts++;
  }
  
  return Array.from(ids);
}

/**
 * Calculate information entropy of generated ID
 * @param length - ID length
 * @param alphabet - Alphabet size
 * @returns Entropy in bits
 */
export function entropy(length: number, alphabet: number): number {
  return length * Math.log2(alphabet);
}

/**
 * Estimate collision probability for batch generation
 * @param length - ID length
 * @param alphabet - Alphabet size
 * @param count - Number of IDs to generate
 * @returns Collision probability (0-1)
 */
export function collisionProbability(
  length: number,
  alphabet: number,
  count: number
): number {
  const space = Math.pow(alphabet, length);
  return 1 - Math.exp((-count * (count - 1)) / (2 * space));
}

// Export default alphabet
export { DEFAULT_ALPHABET };
