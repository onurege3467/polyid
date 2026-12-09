/**
 * Ordered UUID Generator
 * Database-optimized, sortable UUID
 * Similar to ULID but UUID-compatible format
 */

import { randomBytes } from '../utils/random';
import { now } from '../utils/time';
import { hex } from '../utils/base';

/**
 * Generate an ordered UUID (UUID v7 style)
 * First 48 bits are timestamp, remaining are random
 * @returns Ordered UUID string
 */
export function generate(): string {
  const timestamp = now();
  const random = randomBytes(10);

  const bytes = new Uint8Array(16);

  // Timestamp (48 bits, big-endian) in first 6 bytes
  bytes[0] = Math.floor(timestamp / 0x10000000000) & 0xff;
  bytes[1] = Math.floor(timestamp / 0x100000000) & 0xff;
  bytes[2] = (timestamp >>> 24) & 0xff;
  bytes[3] = (timestamp >>> 16) & 0xff;
  bytes[4] = (timestamp >>> 8) & 0xff;
  bytes[5] = timestamp & 0xff;

  // Random in remaining 10 bytes
  bytes.set(random, 6);

  // Set version (7) and variant bits
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  // Format as UUID
  const hexStr = hex(bytes);
  return [
    hexStr.slice(0, 8),
    hexStr.slice(8, 12),
    hexStr.slice(12, 16),
    hexStr.slice(16, 20),
    hexStr.slice(20, 32),
  ].join('-');
}

/**
 * Generate ordered UUID with custom timestamp
 * @param timestamp - Custom timestamp in milliseconds
 * @returns Ordered UUID string
 */
export function generateWithTimestamp(timestamp: number): string {
  const random = randomBytes(10);

  const bytes = new Uint8Array(16);

  // Timestamp (48 bits, big-endian)
  bytes[0] = Math.floor(timestamp / 0x10000000000) & 0xff;
  bytes[1] = Math.floor(timestamp / 0x100000000) & 0xff;
  bytes[2] = (timestamp >>> 24) & 0xff;
  bytes[3] = (timestamp >>> 16) & 0xff;
  bytes[4] = (timestamp >>> 8) & 0xff;
  bytes[5] = timestamp & 0xff;

  // Random
  bytes.set(random, 6);

  // Set version (7) and variant bits
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  // Format as UUID
  const hexStr = hex(bytes);
  return [
    hexStr.slice(0, 8),
    hexStr.slice(8, 12),
    hexStr.slice(12, 16),
    hexStr.slice(16, 20),
    hexStr.slice(20, 32),
  ].join('-');
}

/**
 * Decode ordered UUID
 * @param uuid - Ordered UUID string
 * @returns Decoded components
 */
export function decode(uuid: string): {
  timestamp: number;
  random: string;
} {
  const clean = uuid.replace(/-/g, '');
  if (clean.length !== 32) {
    throw new Error('Invalid UUID format');
  }

  // Extract timestamp from first 12 hex chars (48 bits)
  const timestampHex = clean.slice(0, 12);
  const timestamp = parseInt(timestampHex, 16);

  // Extract random part
  const randomHex = clean.slice(12);

  return {
    timestamp,
    random: randomHex,
  };
}

/**
 * Get timestamp from ordered UUID
 * @param uuid - Ordered UUID string
 * @returns Unix timestamp in milliseconds
 */
export function getTimestamp(uuid: string): number {
  return decode(uuid).timestamp;
}

/**
 * Get date from ordered UUID
 * @param uuid - Ordered UUID string
 * @returns Date object
 */
export function getDate(uuid: string): Date {
  return new Date(getTimestamp(uuid));
}

/**
 * Validate ordered UUID format
 * @param uuid - UUID string to validate
 * @returns True if valid ordered UUID
 */
export function validate(uuid: string): boolean {
  const pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return pattern.test(uuid);
}

/**
 * Compare two ordered UUIDs
 * @param a - First UUID
 * @param b - Second UUID
 * @returns -1 if a < b, 0 if equal, 1 if a > b
 */
export function compare(a: string, b: string): number {
  const cleanA = a.replace(/-/g, '');
  const cleanB = b.replace(/-/g, '');
  
  if (cleanA < cleanB) return -1;
  if (cleanA > cleanB) return 1;
  return 0;
}

/**
 * Check if UUID is ordered (version 7)
 * @param uuid - UUID string
 * @returns True if ordered UUID
 */
export function isOrdered(uuid: string): boolean {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uuid)) {
    return false;
  }
  // Check version is 7
  return uuid.charAt(14) === '7';
}
