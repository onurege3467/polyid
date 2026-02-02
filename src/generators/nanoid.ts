/**
 * NanoID Generator
 * Small, fast, URL-friendly unique IDs
 * Default: 21 characters, URL-safe alphabet
 */

import { randomBytes, randomInt } from '../utils/random';

// URL-safe alphabet: A-Za-z0-9_- (64 characters)
const DEFAULT_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-';
const DEFAULT_SIZE = 21;

/**
 * Generate a NanoID
 * @param size - Length of ID (default: 21)
 * @param alphabet - Custom alphabet (default: URL-safe 64 chars)
 * @returns NanoID string
 */
export function generate(size = DEFAULT_SIZE, alphabet = DEFAULT_ALPHABET): string {
  if (size < 1) return '';
  if (alphabet.length < 1) throw new Error('Alphabet must not be empty');
  
  const mask = (2 << (31 - Math.clz32((alphabet.length - 1) | 1))) - 1;
  const step = Math.ceil((1.6 * mask * size) / alphabet.length);
  
  let id = '';
  
  while (true) {
    const bytes = randomBytes(step);
    
    for (let i = 0; i < step; i++) {
      const byte = bytes[i] & mask;
      if (byte < alphabet.length) {
        id += alphabet[byte];
        if (id.length === size) {
          return id;
        }
      }
    }
  }
}

/**
 * Generate NanoID with custom alphabet (non-secure random for speed)
 * @param size - Length of ID
 * @param alphabet - Custom alphabet
 * @returns NanoID string
 */
export function generateFast(size = DEFAULT_SIZE, alphabet = DEFAULT_ALPHABET): string {
  if (size < 1) return '';
  
  let id = '';
  for (let i = 0; i < size; i++) {
    id += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return id;
}

/**
 * Validate NanoID format
 * @param id - ID to validate
 * @param alphabet - Optional alphabet to validate against
 * @returns True if valid
 */
export function validate(id: string, alphabet?: string): boolean {
  if (id.length < 1) return false;
  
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
 * Generate non-secure NanoID (faster, for non-critical use)
 * @param size - Length of ID
 * @returns NanoID string
 */
export function nonSecure(size = DEFAULT_SIZE): string {
  return generateFast(size, DEFAULT_ALPHABET);
}

/**
 * Generate custom NanoID with specific requirements
 * @param options - Generation options
 * @returns NanoID string
 */
export function custom(options: {
  size?: number;
  alphabet?: string;
  secure?: boolean;
}): string {
  const { size = DEFAULT_SIZE, alphabet = DEFAULT_ALPHABET, secure = true } = options;
  
  if (secure) {
    return generate(size, alphabet);
  }
  return generateFast(size, alphabet);
}

/**
 * Calculate approximate collision probability
 * @param size - ID length
 * @param alphabet - Alphabet size
 * @param count - Number of IDs to generate
 * @returns Probability of collision (0-1)
 */
export function collisionProbability(
  size: number,
  alphabet: number,
  count: number
): number {
  const total = Math.pow(alphabet, size);
  return 1 - Math.exp((-count * (count - 1)) / (2 * total));
}

/**
 * Get recommended ID length for given parameters
 * @param alphabet - Alphabet size
 * @param count - Expected number of IDs
 * @param probability - Max acceptable collision probability (default: 1e-9)
 * @returns Recommended length
 */
export function recommendedLength(
  alphabet: number,
  count: number,
  probability = 1e-9
): number {
  const logProb = Math.log(probability);
  const logAlphabet = Math.log(alphabet);
  const logCount = Math.log(count);
  
  return Math.ceil((logProb + 2 * logCount) / (2 * logAlphabet));
}

// Export default alphabet for reference
export { DEFAULT_ALPHABET as URL_SAFE_ALPHABET };
