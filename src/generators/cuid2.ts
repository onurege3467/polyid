/**
 * CUID2 Generator
 * Improved collision-resistant unique identifier
 * Variable length (24-32 chars), no 'c' prefix, more entropy
 */

import { randomBytes } from '../utils/random';

// CUID2 alphabet (lowercase alphanumeric, excluding ambiguous chars)
const ALPHABET = '0123456789abcdefghjkmnpqrstvwxyz'; // No i, l, o, u
const BASE = ALPHABET.length;

// Default length
const DEFAULT_LENGTH = 24;
const MAX_LENGTH = 32;
const MIN_LENGTH = 4;

/**
 * Calculate hash (simple for demo, real CUID2 uses sha3)
 * @param data - Data to hash
 * @returns Hash value
 */
function hash(data: Uint8Array): number {
  let h = 0;
  for (let i = 0; i < data.length; i++) {
    h = ((h << 5) - h + data[i]) | 0;
  }
  return Math.abs(h);
}

/**
 * Generate entropy
 * @param length - Length of entropy
 * @returns Entropy string
 */
function entropy(length: number): string {
  const bytes = randomBytes(length);
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += ALPHABET[bytes[i] % BASE];
  }
  
  return result;
}

/**
 * Generate a CUID2
 * @param length - Length of ID (default: 24, min: 4, max: 32)
 * @returns CUID2 string
 */
export function generate(length = DEFAULT_LENGTH): string {
  const len = Math.max(MIN_LENGTH, Math.min(length, MAX_LENGTH));
  
  // First character must be a letter (for valid JavaScript identifier)
  const letterAlphabet = 'abcdefghjkmnpqrstvwxyz';
  const first = letterAlphabet[randomBytes(1)[0] % letterAlphabet.length];
  
  // Rest is entropy
  const rest = entropy(len - 1);
  
  return first + rest;
}

/**
 * Create a CUID2 with specific options
 * @param options - Generation options
 * @returns CUID2 string
 */
export function create(options: {
  length?: number;
  fingerprint?: string;
} = {}): string {
  const length = options.length ?? DEFAULT_LENGTH;
  
  if (options.fingerprint) {
    // Include fingerprint in generation
    const fp = options.fingerprint.slice(0, 4);
    const remaining = length - fp.length - 1;
    const letterAlphabet = 'abcdefghjkmnpqrstvwxyz';
    const first = letterAlphabet[randomBytes(1)[0] % letterAlphabet.length];
    return first + fp + entropy(remaining);
  }
  
  return generate(length);
}

/**
 * Validate CUID2 format
 * @param cuid2 - CUID2 string to validate
 * @returns True if valid
 */
export function validate(cuid2: string): boolean {
  // Must be 4-32 characters, start with lowercase letter, rest from alphabet
  if (cuid2.length < MIN_LENGTH || cuid2.length > MAX_LENGTH) return false;
  
  // First character must be a letter
  const first = cuid2[0];
  if (!/^[a-z]$/.test(first)) return false;
  
  // Rest must be from alphabet
  for (let i = 1; i < cuid2.length; i++) {
    if (ALPHABET.indexOf(cuid2[i]) === -1) {
      return false;
    }
  }
  
  return true;
}

/**
 * Check if string is a valid CUID2
 * @param id - ID to check
 * @returns True if valid CUID2
 */
export function isCuid2(id: string): boolean {
  return validate(id);
}

/**
 * Get info about CUID2
 * @param cuid2 - CUID2 string
 * @returns Info object
 */
export function info(cuid2: string): {
  valid: boolean;
  length: number;
  startsWithLetter: boolean;
} {
  return {
    valid: validate(cuid2),
    length: cuid2.length,
    startsWithLetter: /^[a-z]/.test(cuid2),
  };
}

// Export alphabet for reference
export { ALPHABET as CUID2_ALPHABET };
