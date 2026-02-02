/**
 * KSUID Generator
 * K-Sortable Unique Identifier
 * 27 characters base62-encoded: 4 bytes timestamp + 16 bytes random
 */

import { randomBytes } from '../utils/random';
import { now, EPOCHS } from '../utils/time';

// Base62 alphabet
const BASE62_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const BASE62_DECODE: Record<string, number> = {};
for (let i = 0; i < BASE62_ALPHABET.length; i++) {
  BASE62_DECODE[BASE62_ALPHABET[i]] = i;
}

// KSUID epoch: May 13, 2014 (different from Unix epoch)
const KSUID_EPOCH = EPOCHS.SONYFLAKE; // 1388534400000

/**
 * Encode bytes to base62
 * @param bytes - Uint8Array to encode
 * @returns Base62 string
 */
function encodeBase62(bytes: Uint8Array): string {
  // Convert to BigInt
  let value = BigInt(0);
  for (let i = 0; i < bytes.length; i++) {
    value = (value << BigInt(8)) | BigInt(bytes[i]);
  }
  
  if (value === BigInt(0)) return BASE62_ALPHABET[0];
  
  let result = '';
  while (value > BigInt(0)) {
    result = BASE62_ALPHABET[Number(value % BigInt(62))] + result;
    value = value / BigInt(62);
  }
  
  // Pad to 27 characters
  return result.padStart(27, '0');
}

/**
 * Decode base62 string to bytes
 * @param str - Base62 string
 * @returns Uint8Array
 */
function decodeBase62(str: string): Uint8Array {
  let value = BigInt(0);
  
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const val = BASE62_DECODE[char];
    if (val === undefined) {
      throw new Error(`Invalid base62 character: ${char}`);
    }
    value = value * BigInt(62) + BigInt(val);
  }
  
  // Convert to 20 bytes (4 timestamp + 16 payload)
  const bytes = new Uint8Array(20);
  for (let i = 19; i >= 0; i--) {
    bytes[i] = Number(value & BigInt(0xff));
    value = value >> BigInt(8);
  }
  
  return bytes;
}

/**
 * Generate a KSUID
 * @param timestamp - Optional timestamp (default: now)
 * @returns KSUID string (27 characters)
 */
export function generate(timestamp?: number): string {
  const ts = timestamp ?? now();
  
  // Timestamp relative to KSUID epoch (seconds)
  const relativeTs = Math.floor((ts - KSUID_EPOCH) / 1000);
  
  // Create 20-byte payload: 4 bytes timestamp + 16 bytes random
  const payload = new Uint8Array(20);
  
  // Timestamp (4 bytes, big-endian)
  payload[0] = (relativeTs >>> 24) & 0xff;
  payload[1] = (relativeTs >>> 16) & 0xff;
  payload[2] = (relativeTs >>> 8) & 0xff;
  payload[3] = relativeTs & 0xff;
  
  // Random (16 bytes)
  const random = randomBytes(16);
  payload.set(random, 4);
  
  return encodeBase62(payload);
}

/**
 * Decode KSUID to components
 * @param ksuid - KSUID string
 * @returns Decoded components
 */
export function decode(ksuid: string): { timestamp: number; payload: Uint8Array } {
  if (!validate(ksuid)) {
    throw new Error('Invalid KSUID format');
  }
  
  const bytes = decodeBase62(ksuid);
  
  // Extract timestamp (first 4 bytes)
  const relativeTs = (bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3];
  const timestamp = (relativeTs * 1000) + KSUID_EPOCH;
  
  // Extract payload (remaining 16 bytes)
  const payload = bytes.slice(4);
  
  return {
    timestamp,
    payload,
  };
}

/**
 * Validate KSUID format
 * @param ksuid - KSUID string to validate
 * @returns True if valid
 */
export function validate(ksuid: string): boolean {
  if (ksuid.length !== 27) return false;
  
  // Check all characters are valid base62
  for (let i = 0; i < ksuid.length; i++) {
    if (BASE62_DECODE[ksuid[i]] === undefined) {
      return false;
    }
  }
  
  return true;
}

/**
 * Get timestamp from KSUID
 * @param ksuid - KSUID string
 * @returns Unix timestamp in milliseconds
 */
export function getTimestamp(ksuid: string): number {
  const decoded = decode(ksuid);
  return decoded.timestamp;
}

/**
 * Compare two KSUIDs for sorting
 * @param a - First KSUID
 * @param b - Second KSUID
 * @returns -1 if a < b, 0 if equal, 1 if a > b
 */
export function compare(a: string, b: string): number {
  if (a.length !== b.length) {
    return a.length - b.length;
  }
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Get raw bytes from KSUID
 * @param ksuid - KSUID string
 * @returns 20-byte Uint8Array
 */
export function toBytes(ksuid: string): Uint8Array {
  return decodeBase62(ksuid);
}

/**
 * Create KSUID from raw bytes
 * @param bytes - 20-byte Uint8Array
 * @returns KSUID string
 */
export function fromBytes(bytes: Uint8Array): string {
  if (bytes.length !== 20) {
    throw new Error('KSUID requires exactly 20 bytes');
  }
  return encodeBase62(bytes);
}
