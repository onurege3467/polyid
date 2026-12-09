/**
 * Timestamp-based ID Generators
 * IDs based on current time with optional random suffix
 */

import { randomBytes } from '../utils/random';
import { now, toISO } from '../utils/time';

// Default separator
const DEFAULT_SEPARATOR = '_';

/**
 * Generate timestamp-based ID
 * @param options - Generation options
 * @returns Timestamp ID string
 */
export function generate(options: {
  prefix?: string;
  separator?: string;
  randomLength?: number;
  format?: 'ms' | 'iso' | 'seconds';
} = {}): string {
  const {
    prefix,
    separator = DEFAULT_SEPARATOR,
    randomLength = 4,
    format = 'ms',
  } = options;

  let timestamp: string;
  
  switch (format) {
    case 'iso':
      timestamp = toISO().replace(/[:.]/g, '-');
      break;
    case 'seconds':
      timestamp = Math.floor(Date.now() / 1000).toString();
      break;
    case 'ms':
    default:
      timestamp = now().toString();
  }

  // Generate random suffix
  const bytes = randomBytes(randomLength);
  const random = Array.from(bytes)
    .map(b => b.toString(36))
    .join('')
    .slice(0, randomLength);

  const parts: string[] = [];
  if (prefix) parts.push(prefix);
  parts.push(timestamp);
  if (randomLength > 0) parts.push(random);

  return parts.join(separator);
}

/**
 * Generate ISO 8601 timestamp
 * @returns ISO 8601 string
 */
export function iso(): string {
  return toISO();
}

/**
 * Generate Unix epoch timestamp (milliseconds)
 * @returns Timestamp string
 */
export function epoch(): string {
  return now().toString();
}

/**
 * Generate Unix epoch timestamp (seconds)
 * @returns Timestamp string
 */
export function epochSeconds(): string {
  return Math.floor(Date.now() / 1000).toString();
}

// Sequence counter for generateSequence
const sequences = new Map<string, number>();

/**
 * Generate sequential ID with prefix
 * @param prefix - ID prefix
 * @returns Sequential ID string
 */
export function sequence(prefix = ''): string {
  const current = sequences.get(prefix) || 0;
  const next = current + 1;
  sequences.set(prefix, next);
  return `${prefix}${next}`;
}

/**
 * Reset sequence counter
 * @param prefix - Prefix to reset (empty = all)
 */
export function resetSequence(prefix?: string): void {
  if (prefix === undefined) {
    sequences.clear();
  } else {
    sequences.delete(prefix);
  }
}

/**
 * Get current sequence value
 * @param prefix - Sequence prefix
 * @returns Current value
 */
export function currentSequence(prefix = ''): number {
  return sequences.get(prefix) || 0;
}

/**
 * Generate time-ordered ID (similar to MongoDB ObjectId but shorter)
 * @param prefix - Optional prefix
 * @returns Time-ordered ID
 */
export function timeOrdered(prefix?: string): string {
  const timestamp = now().toString(36).padStart(8, '0');
  const random = Array.from(randomBytes(4))
    .map(b => b.toString(36).padStart(2, '0'))
    .join('');
  
  if (prefix) {
    return `${prefix}_${timestamp}${random}`;
  }
  return timestamp + random;
}

/**
 * Generate sortable timestamp ID (base36 encoded)
 * @returns Sortable ID string
 */
export function sortable(): string {
  let timestamp = now();
  const random = randomBytes(8);

  // Combine timestamp (6 bytes) + random (8 bytes, 64 bits: collision-safe at millions/sec)
  const combined = new Uint8Array(14);
  
  // Timestamp in big-endian
  for (let i = 5; i >= 0; i--) {
    combined[i] = timestamp & 0xff;
    timestamp = Math.floor(timestamp / 256);
  }
  
  // Random bytes
  combined.set(random, 6);
  
  // Convert to base36
  let value = BigInt(0);
  for (let i = 0; i < combined.length; i++) {
    value = (value << BigInt(8)) | BigInt(combined[i]);
  }
  
  // Fixed width keeps lexicographic order equal to time order
  return value.toString(36).padStart(22, '0');
}

/**
 * Parse timestamp ID
 * @param id - Timestamp ID
 * @param separator - Separator used
 * @returns Parsed components
 */
export function parse(
  id: string,
  separator = DEFAULT_SEPARATOR
): { prefix?: string; timestamp: string; random?: string } {
  const parts = id.split(separator);
  
  if (parts.length === 1) {
    return { timestamp: parts[0] };
  } else if (parts.length === 2) {
    // Could be prefix+timestamp or timestamp+random
    const first = parts[0];
    const second = parts[1];
    
    // If first is numeric, it's timestamp_random
    if (/^\d+$/.test(first)) {
      return { timestamp: first, random: second };
    }
    // Otherwise it's prefix_timestamp
    return { prefix: first, timestamp: second };
  } else {
    return {
      prefix: parts[0],
      timestamp: parts[1],
      random: parts[2],
    };
  }
}

/**
 * Validate timestamp ID format
 * @param id - ID to validate
 * @param options - Validation options
 * @returns True if valid
 */
export function validate(
  id: string,
  options: {
    requirePrefix?: boolean;
    requireRandom?: boolean;
    separator?: string;
  } = {}
): boolean {
  const { requirePrefix, requireRandom, separator = DEFAULT_SEPARATOR } = options;
  
  const parts = id.split(separator);
  
  if (requirePrefix && parts.length < 2) return false;
  if (requireRandom && parts.length < (requirePrefix ? 3 : 2)) return false;
  
  // At least one part should be numeric (timestamp)
  const hasTimestamp = parts.some(p => /^\d+$/.test(p));
  return hasTimestamp;
}
