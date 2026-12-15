/**
 * COMB GUID Generator
 * Sequential GUID optimized for SQL Server
 * Combines timestamp with random data for sequential ordering
 */

import { randomBytes } from '../utils/random';
import { now } from '../utils/time';
import { hex, hexDecode } from '../utils/base';

/**
 * Generate a COMB GUID (SQL Server optimized)
 * Puts timestamp at the end for SQL Server index optimization
 * @returns COMB GUID string
 */
export function generate(): string {
  const timestamp = now();
  const random = randomBytes(10);

  const bytes = new Uint8Array(16);

  // First 10 bytes: random
  bytes.set(random, 0);

  // Last 6 bytes: timestamp (big-endian for SQL Server sorting)
  bytes[10] = Math.floor(timestamp / 0x10000000000) & 0xff;
  bytes[11] = Math.floor(timestamp / 0x100000000) & 0xff;
  bytes[12] = (timestamp >>> 24) & 0xff;
  bytes[13] = (timestamp >>> 16) & 0xff;
  bytes[14] = (timestamp >>> 8) & 0xff;
  bytes[15] = timestamp & 0xff;

  // Format as GUID (SQL Server style: first 3 groups are timestamp-ish)
  const hexStr = hex(bytes);
  
  // Reorder for SQL Server GUID format
  // SQL Server sorts by the last 6 bytes first in some scenarios
  return [
    hexStr.slice(0, 8),
    hexStr.slice(8, 12),
    hexStr.slice(12, 16),
    hexStr.slice(16, 20),
    hexStr.slice(20, 32),
  ].join('-');
}

/**
 * Generate COMB GUID with custom timestamp
 * @param timestamp - Custom timestamp in milliseconds
 * @returns COMB GUID string
 */
export function generateWithTimestamp(timestamp: number): string {
  const random = randomBytes(10);

  const bytes = new Uint8Array(16);
  bytes.set(random, 0);

  bytes[10] = Math.floor(timestamp / 0x10000000000) & 0xff;
  bytes[11] = Math.floor(timestamp / 0x100000000) & 0xff;
  bytes[12] = (timestamp >>> 24) & 0xff;
  bytes[13] = (timestamp >>> 16) & 0xff;
  bytes[14] = (timestamp >>> 8) & 0xff;
  bytes[15] = timestamp & 0xff;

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
 * Decode COMB GUID
 * @param comb - COMB GUID string
 * @returns Decoded components
 */
export function decode(comb: string): {
  timestamp: number;
  random: string;
} {
  const clean = comb.replace(/-/g, '');
  if (clean.length !== 32) {
    throw new Error('Invalid COMB GUID format');
  }

  // Random is first 20 hex chars
  const randomHex = clean.slice(0, 20);

  // Timestamp is last 12 hex chars (48 bits)
  const timestampHex = clean.slice(20);
  const timestamp = parseInt(timestampHex, 16);

  return {
    timestamp,
    random: randomHex,
  };
}

/**
 * Get timestamp from COMB GUID
 * @param comb - COMB GUID string
 * @returns Unix timestamp in milliseconds
 */
export function getTimestamp(comb: string): number {
  return decode(comb).timestamp;
}

/**
 * Get date from COMB GUID
 * @param comb - COMB GUID string
 * @returns Date object
 */
export function getDate(comb: string): Date {
  return new Date(getTimestamp(comb));
}

/**
 * Validate COMB GUID format
 * @param comb - GUID string to validate
 * @returns True if valid COMB GUID
 */
export function validate(comb: string): boolean {
  const pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return pattern.test(comb);
}

/**
 * Compare two COMB GUIDs
 * @param a - First COMB
 * @param b - Second COMB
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
 * Convert COMB to bytes
 * @param comb - COMB GUID string
 * @returns Uint8Array
 */
export function toBytes(comb: string): Uint8Array {
  return hexDecode(comb.replace(/-/g, ''));
}

/**
 * Create COMB from bytes
 * @param bytes - 16-byte Uint8Array
 * @returns COMB GUID string
 */
export function fromBytes(bytes: Uint8Array): string {
  if (bytes.length !== 16) {
    throw new Error('COMB GUID requires exactly 16 bytes');
  }
  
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
 * Generate sequential GUID optimized for MySQL
 * MySQL orders by the first 4 bytes, so we put timestamp there
 * @returns MySQL-optimized sequential GUID
 */
export function generateForMySQL(): string {
  const timestamp = now();
  const random = randomBytes(12);

  const bytes = new Uint8Array(16);

  // First 4 bytes: timestamp (for MySQL ordering)
  bytes[0] = (timestamp >>> 24) & 0xff;
  bytes[1] = (timestamp >>> 16) & 0xff;
  bytes[2] = (timestamp >>> 8) & 0xff;
  bytes[3] = timestamp & 0xff;

  // Rest: random
  bytes.set(random, 4);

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
 * Generate sequential GUID optimized for PostgreSQL
 * PostgreSQL uses UUID type which preserves byte order
 * @returns PostgreSQL-optimized sequential GUID
 */
export function generateForPostgres(): string {
  // Same as standard COMB - PostgreSQL preserves byte order
  return generate();
}
