/**
 * CUID Generator (Classic)
 * Collision-resistant Unique Identifier
 * Format: c + 24 lowercase alphanumeric characters
 */

import { randomBytes } from '../utils/random';

// CUID alphabet (lowercase alphanumeric)
const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyz';
const BASE = 36;

// Block sizes for different components
const BLOCK_SIZE = 4;
const DISCRETE_VALUES = Math.pow(BASE, BLOCK_SIZE);

// Counter for preventing collisions
let counter = 0;

/**
 * Get current timestamp in base36
 * @returns Base36 timestamp string
 */
function timestamp(): string {
  return Date.now().toString(BASE);
}

/**
 * Get counter value
 * @returns Counter string
 */
function getCounter(): string {
  counter = counter < DISCRETE_VALUES ? counter : 0;
  const c = counter++;
  return c.toString(BASE).padStart(4, '0');
}

/**
 * Generate random block
 * @returns Random block string
 */
function randomBlock(): string {
  const random = Math.floor(Math.random() * DISCRETE_VALUES);
  return random.toString(BASE).padStart(4, '0');
}

/**
 * Generate secure random block
 * @returns Secure random block string
 */
function secureRandomBlock(): string {
  const bytes = randomBytes(4);
  const value = (bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3];
  return (Math.abs(value) % DISCRETE_VALUES).toString(BASE).padStart(4, '0');
}

/**
 * Get browser fingerprint (simulated for Node.js)
 * @returns Fingerprint string
 */
function fingerprint(): string {
  // In browser, this would use navigator info
  // In Node.js, we use process info
  let fp = '';
  if (typeof process !== 'undefined') {
    fp = (process.pid || 0).toString(BASE).slice(0, 4).padStart(2, '0');
  } else {
    fp = Math.floor(Math.random() * 1296).toString(BASE).padStart(2, '0');
  }
  return fp;
}

/**
 * Generate a CUID
 * @returns CUID string (25 characters, starts with 'c')
 */
export function generate(): string {
  // c + timestamp(6-8) + counter(4) + fingerprint(2) + random(4+4+4)
  const parts = [
    'c',
    timestamp(),
    getCounter(),
    fingerprint(),
    secureRandomBlock(),
    secureRandomBlock(),
    secureRandomBlock(),
  ];
  
  return parts.join('').slice(0, 25);
}

/**
 * Generate a CUID slug (shorter version)
 * @returns CUID slug (7-10 characters)
 */
export function slug(): string {
  const parts = [
    getCounter().slice(0, 2),
    timestamp().slice(-2),
    secureRandomBlock().slice(0, 2),
  ];
  
  return parts.join('');
}

/**
 * Validate CUID format
 * @param cuid - CUID string to validate
 * @returns True if valid
 */
export function validate(cuid: string): boolean {
  // Must start with 'c' and be 25 characters of lowercase alphanumeric
  return /^c[0-9a-z]{24}$/.test(cuid);
}

/**
 * Validate CUID slug format
 * @param slug - Slug string to validate
 * @returns True if valid
 */
export function validateSlug(slug: string): boolean {
  // Slug is 6-10 characters of lowercase alphanumeric
  return /^[0-9a-z]{6,10}$/.test(slug);
}

/**
 * Check if string is a CUID (classic or slug)
 * @param id - ID to check
 * @returns True if CUID or slug
 */
export function isCuid(id: string): boolean {
  return validate(id) || validateSlug(id);
}

/**
 * Get timestamp from CUID (approximate)
 * @param cuid - CUID string
 * @returns Timestamp in milliseconds
 */
export function getTimestamp(cuid: string): number | null {
  if (!validate(cuid)) return null;
  
  // Extract timestamp portion (characters 1-8 typically)
  const tsPart = cuid.slice(1, 9);
  try {
    return parseInt(tsPart, BASE);
  } catch {
    return null;
  }
}
