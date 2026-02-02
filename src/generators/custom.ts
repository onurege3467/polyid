/**
 * Custom ID Builder
 * Build custom ID formats with various options
 */

import { randomBytes } from '../utils/random';
import { now, toISO } from '../utils/time';
import { base32, base58, base62, hex } from '../utils/base';

/**
 * Custom ID options
 */
export interface CustomOptions {
  /** Prefix for the ID */
  prefix?: string;
  /** Separator between parts (default: '_') */
  separator?: string;
  /** Format: 'alphanumeric' | 'numeric' | 'hex' | 'base32' | 'base58' | 'base62' */
  format?: 'alphanumeric' | 'numeric' | 'hex' | 'base32' | 'base58' | 'base62';
  /** Length of random part */
  length?: number;
  /** Include timestamp */
  timestamp?: boolean;
  /** Timestamp format: 'ms' | 'iso' | 'hex' */
  timestampFormat?: 'ms' | 'iso' | 'hex';
  /** Include random component */
  random?: boolean;
  /** Include checksum */
  checksum?: boolean;
  /** Custom alphabet (overrides format) */
  alphabet?: string;
  /** Case: 'upper' | 'lower' | 'mixed' */
  case?: 'upper' | 'lower' | 'mixed';
}

/**
 * Custom ID generator function type
 */
export type CustomGenerator = () => string;

// Default alphabets
const ALPHABETS = {
  alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
  numeric: '0123456789',
  hex: '0123456789abcdef',
  base32: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',
  base58: '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz',
  base62: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
};

/**
 * Generate random string with given alphabet
 * @param length - Length of string
 * @param alphabet - Character set
 * @returns Random string
 */
function generateRandom(length: number, alphabet: string): string {
  const bytes = randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += alphabet[bytes[i] % alphabet.length];
  }
  return result;
}

/**
 * Calculate simple checksum
 * @param data - Data to checksum
 * @returns Checksum character
 */
function calculateChecksum(data: string): string {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data.charCodeAt(i);
  }
  return ALPHABETS.alphanumeric[sum % 62];
}

/**
 * Apply case transformation
 * @param str - String to transform
 * @param caseType - Case type
 * @returns Transformed string
 */
function applyCase(str: string, caseType?: 'upper' | 'lower' | 'mixed'): string {
  switch (caseType) {
    case 'upper':
      return str.toUpperCase();
    case 'lower':
      return str.toLowerCase();
    case 'mixed':
    default:
      return str;
  }
}

/**
 * Create custom ID generator
 * @param options - Custom ID options
 * @returns Generator function
 */
export function create(options: CustomOptions = {}): CustomGenerator {
  const {
    prefix,
    separator = '_',
    format = 'alphanumeric',
    length = 16,
    timestamp = false,
    timestampFormat = 'ms',
    random = true,
    checksum = false,
    alphabet,
    case: caseType,
  } = options;

  // Determine alphabet to use
  const chars = alphabet || ALPHABETS[format];

  return (): string => {
    const parts: string[] = [];

    // Add prefix
    if (prefix) {
      parts.push(prefix);
    }

    // Add timestamp
    if (timestamp) {
      let ts: string;
      switch (timestampFormat) {
        case 'iso':
          ts = toISO();
          break;
        case 'hex':
          ts = now().toString(16);
          break;
        case 'ms':
        default:
          ts = now().toString();
      }
      parts.push(ts);
    }

    // Add random part
    if (random) {
      let randomStr: string;
      
      switch (format) {
        case 'base32':
          randomStr = base32(randomBytes(Math.ceil(length * 5 / 8))).slice(0, length);
          break;
        case 'base58':
          randomStr = base58(randomBytes(Math.ceil(length * 8 / 11.5))).slice(0, length);
          break;
        case 'base62':
          randomStr = base62(randomBytes(Math.ceil(length * 8 / 11.5))).slice(0, length);
          break;
        case 'hex':
          randomStr = hex(randomBytes(Math.ceil(length / 2))).slice(0, length);
          break;
        case 'numeric':
        case 'alphanumeric':
        default:
          randomStr = generateRandom(length, chars);
      }
      
      parts.push(applyCase(randomStr, caseType));
    }

    // Join parts
    let id = parts.join(separator);

    // Add checksum
    if (checksum) {
      id += separator + calculateChecksum(id);
    }

    return id;
  };
}

/**
 * Create a simple prefixed ID generator
 * @param prefix - ID prefix
 * @param length - Random part length
 * @returns Generator function
 */
export function createPrefixed(prefix: string, length = 16): CustomGenerator {
  return create({ prefix, length, timestamp: false });
}

/**
 * Create a timestamp-based ID generator
 * @param prefix - Optional prefix
 * @param separator - Separator
 * @returns Generator function
 */
export function createTimestamped(
  prefix?: string,
  separator = '_'
): CustomGenerator {
  return create({ prefix, separator, timestamp: true, random: true, length: 8 });
}

/**
 * Create a numeric ID generator
 * @param length - Length of numeric part
 * @returns Generator function
 */
export function createNumeric(length = 10): CustomGenerator {
  return create({ format: 'numeric', length, timestamp: false });
}

/**
 * Create a safe ID generator (no ambiguous characters)
 * @param length - ID length
 * @returns Generator function
 */
export function createSafe(length = 16): CustomGenerator {
  const safeAlphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
  return create({ alphabet: safeAlphabet, length, timestamp: false });
}

/**
 * Validate custom ID
 * @param id - ID to validate
 * @param options - Validation options (same as create options)
 * @returns True if valid
 */
export function validate(id: string, options: CustomOptions = {}): boolean {
  const {
    prefix,
    separator = '_',
    format = 'alphanumeric',
    length = 16,
    timestamp = false,
    checksum = false,
    alphabet,
  } = options;

  const chars = alphabet || ALPHABETS[format];
  const charSet = new Set(chars);

  let remaining = id;

  // Check prefix
  if (prefix) {
    if (!remaining.startsWith(prefix + separator)) {
      return false;
    }
    remaining = remaining.slice((prefix + separator).length);
  }

  // Check timestamp
  if (timestamp) {
    // Timestamp part ends at next separator or random part
    const parts = remaining.split(separator);
    if (parts.length < (checksum ? 2 : 1)) {
      return false;
    }
    // First part after prefix should be timestamp (numeric)
    if (!/^\d+$/.test(parts[0])) {
      return false;
    }
    remaining = parts.slice(1).join(separator);
  }

  // Check checksum
  if (checksum) {
    const lastSepIndex = remaining.lastIndexOf(separator);
    if (lastSepIndex === -1) {
      return false;
    }
    const data = remaining.slice(0, lastSepIndex);
    const expectedChecksum = remaining.slice(lastSepIndex + 1);
    if (expectedChecksum !== calculateChecksum(data)) {
      return false;
    }
    remaining = data;
  }

  // Check remaining characters
  if (remaining.length !== length) {
    return false;
  }

  for (const char of remaining) {
    if (!charSet.has(char)) {
      return false;
    }
  }

  return true;
}

// Export types
export type { CustomOptions, CustomGenerator };
