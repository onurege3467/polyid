/**
 * UUID Generators (RFC 4122 and draft versions)
 * Supports: v1, v3, v4, v5, v6, v7
 */

import { randomBytes } from '../utils/random';
import { hexDecode } from '../utils/base';
import { now } from '../utils/time';

// UUID namespaces (pre-defined)
export const UUID_NAMESPACES = {
  DNS: '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
  URL: '6ba7b811-9dad-11d1-80b4-00c04fd430c8',
  OID: '6ba7b812-9dad-11d1-80b4-00c04fd430c8',
  X500: '6ba7b814-9dad-11d1-80b4-00c04fd430c8',
  NIL: '00000000-0000-0000-0000-000000000000',
  MAX: 'ffffffff-ffff-ffff-ffff-ffffffffffff',
} as const;

// Node ID for v1 (simulated MAC address)
let nodeId: Uint8Array | null = null;
let v1ClockSequence = 0;

/**
 * Get or generate node ID (6 bytes, simulates MAC address)
 * @returns 6-byte node ID
 */
function getNodeId(): Uint8Array {
  if (!nodeId) {
    nodeId = randomBytes(6);
    // Set multicast bit to avoid conflicts with real MAC addresses
    nodeId[0] |= 0x01;
  }
  return nodeId;
}

/**
 * Clock sequence for v1/v6: random once, bumped only if the clock moves backwards (RFC 9562 §6.1)
 */
function getClockSequence(): number {
  if (v1ClockSequence === 0) {
    const bytes = randomBytes(2);
    v1ClockSequence = (((bytes[0] << 8) | bytes[1]) & 0x3fff) || 1;
  }
  return v1ClockSequence;
}

// 60-bit Gregorian timestamp (100 ns units) with a sub-millisecond counter so
// consecutive calls in the same millisecond never repeat.
let lastMs = -1;
let subMs = 0;
function gregorianTime(): bigint {
  let ms = now();
  if (ms === lastMs) {
    if (++subMs > 9999) {
      while (ms <= lastMs) ms = now();
      subMs = 0;
    }
  } else {
    if (ms < lastMs) v1ClockSequence = ((getClockSequence() + 1) & 0x3fff) || 1;
    subMs = 0;
  }
  lastMs = ms;
  return BigInt(ms) * 10000n + BigInt(subMs) + 122192928000000000n;
}

/**
 * Convert UUID bytes to string format
 * @param bytes - 16-byte UUID
 * @returns UUID string
 */
const H: string[] = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));

function bytesToUUID(b: Uint8Array): string {
  return H[b[0]] + H[b[1]] + H[b[2]] + H[b[3]] + '-' + H[b[4]] + H[b[5]] + '-' +
    H[b[6]] + H[b[7]] + '-' + H[b[8]] + H[b[9]] + '-' +
    H[b[10]] + H[b[11]] + H[b[12]] + H[b[13]] + H[b[14]] + H[b[15]];
}

const webCrypto = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
const nativeUUID: (() => string) | null =
  typeof webCrypto?.randomUUID === 'function' ? () => webCrypto.randomUUID!() : null;

/**
 * Parse UUID string to bytes
 * @param uuid - UUID string
 * @returns 16-byte array
 */
export function parse(uuid: string): Uint8Array {
  const clean = uuid.replace(/-/g, '');
  if (clean.length !== 32) {
    throw new Error('Invalid UUID format');
  }
  return hexDecode(clean);
}

/**
 * Validate UUID format
 * @param uuid - UUID string to validate
 * @returns True if valid
 */
export function validate(uuid: string): boolean {
  const pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return pattern.test(uuid);
}

/**
 * Generate UUID v1 (timestamp + MAC/node based)
 * @returns UUID v1 string
 */
export function v1(): string {
  // UUID timestamp is in 100-nanosecond intervals since Oct 15, 1582
  const uuidTimestamp = gregorianTime();
  
  const timeLow = Number(uuidTimestamp & 0xffffffffn);
  const timeMid = Number((uuidTimestamp >> 32n) & 0xffffn);
  const timeHigh = Number((uuidTimestamp >> 48n) & 0x0fffn);
  
  const clockSeq = getClockSequence();
  const node = getNodeId();
  
  const bytes = new Uint8Array(16);
  
  // Time low (4 bytes)
  bytes[0] = (timeLow >>> 24) & 0xff;
  bytes[1] = (timeLow >>> 16) & 0xff;
  bytes[2] = (timeLow >>> 8) & 0xff;
  bytes[3] = timeLow & 0xff;
  
  // Time mid (2 bytes)
  bytes[4] = (timeMid >>> 8) & 0xff;
  bytes[5] = timeMid & 0xff;
  
  // Time high and version (2 bytes)
  bytes[6] = ((timeHigh >>> 8) & 0x0f) | 0x10; // version 1
  bytes[7] = timeHigh & 0xff;
  
  // Clock sequence and variant (2 bytes)
  bytes[8] = ((clockSeq >>> 8) & 0x3f) | 0x80; // variant 10
  bytes[9] = clockSeq & 0xff;
  
  // Node (6 bytes)
  bytes.set(node, 10);
  
  return bytesToUUID(bytes);
}

/**
 * Generate UUID v3 (MD5 namespace-based)
 * @param name - Name to hash
 * @param namespace - Namespace UUID
 * @returns UUID v3 string
 */
export function v3(name: string, namespace: string): string {
  const nsBytes = parse(namespace);
  const nameBytes = new TextEncoder().encode(name);
  
  const data = new Uint8Array(nsBytes.length + nameBytes.length);
  data.set(nsBytes);
  data.set(nameBytes, nsBytes.length);
  
  // Use Node.js crypto for MD5
  let hash: Uint8Array;
  if (typeof process !== 'undefined' && process.versions?.node) {
    const crypto = require('crypto');
    hash = new Uint8Array(crypto.createHash('md5').update(Buffer.from(data)).digest());
  } else {
    // Browser fallback - use simple hash (not real MD5 for browser)
    hash = simpleHash(data, 16);
  }
  
  // Set version (3) and variant bits
  hash[6] = (hash[6] & 0x0f) | 0x30;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  
  return bytesToUUID(hash);
}

/**
 * Generate UUID v4 (random)
 * @returns UUID v4 string
 */
export function v4(): string {
  if (nativeUUID) return nativeUUID();
  const bytes = randomBytes(16);
  
  // Set version (4) and variant bits
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  
  return bytesToUUID(bytes);
}

/**
 * Generate UUID v5 (SHA1 namespace-based)
 * @param name - Name to hash
 * @param namespace - Namespace UUID
 * @returns UUID v5 string
 */
export function v5(name: string, namespace: string): string {
  const nsBytes = parse(namespace);
  const nameBytes = new TextEncoder().encode(name);
  
  const data = new Uint8Array(nsBytes.length + nameBytes.length);
  data.set(nsBytes);
  data.set(nameBytes, nsBytes.length);
  
  // Use Node.js crypto for SHA1
  let hash: Uint8Array;
  if (typeof process !== 'undefined' && process.versions?.node) {
    const crypto = require('crypto');
    hash = new Uint8Array(crypto.createHash('sha1').update(Buffer.from(data)).digest());
  } else {
    // Browser fallback
    hash = simpleHash(data, 20);
  }
  
  // Set version (5) and variant bits
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  
  return bytesToUUID(hash.slice(0, 16));
}

/**
 * Generate UUID v6 (reordered v1, sortable)
 * @returns UUID v6 string
 */
export function v6(): string {
  // RFC 9562 v6: the 60-bit timestamp is stored most-significant first, so IDs sort by time
  const ts = gregorianTime();
  const clockSeq = getClockSequence();
  const bytes = new Uint8Array(16);
  const high = ts >> 12n; // top 48 bits
  for (let i = 5; i >= 0; i--) bytes[5 - i] = Number((high >> BigInt(i * 8)) & 0xffn);
  bytes[6] = 0x60 | Number((ts >> 8n) & 0x0fn);
  bytes[7] = Number(ts & 0xffn);
  bytes[8] = ((clockSeq >>> 8) & 0x3f) | 0x80;
  bytes[9] = clockSeq & 0xff;
  bytes.set(getNodeId(), 10);
  return bytesToUUID(bytes);
}

/**
 * Generate UUID v7 (time-sortable, modern)
 * @returns UUID v7 string
 */
// v7 monotonic state: 12-bit rand_a acts as a counter within the same millisecond (RFC 9562 §6.2 method 1)
let v7LastMs = -1;
let v7Seq = 0;

export function v7(): string {
  let timestamp = now();
  const bytes = randomBytes(16);

  if (timestamp <= v7LastMs) {
    timestamp = v7LastMs;
    if (++v7Seq > 0xfff) {
      // counter exhausted: borrow the next millisecond
      timestamp = ++v7LastMs;
      v7Seq = bytes[7] & 0x7ff;
    }
  } else {
    // fresh random start, top bit clear to leave room for increments
    v7Seq = ((bytes[6] & 0x07) << 8) | bytes[7];
  }
  v7LastMs = timestamp;

  // Timestamp (48 bits, big-endian) in first 6 bytes
  bytes[0] = Math.floor(timestamp / 0x10000000000) & 0xff;
  bytes[1] = Math.floor(timestamp / 0x100000000) & 0xff;
  bytes[2] = (timestamp >>> 24) & 0xff;
  bytes[3] = (timestamp >>> 16) & 0xff;
  bytes[4] = (timestamp >>> 8) & 0xff;
  bytes[5] = timestamp & 0xff;

  // Version 7 + 12-bit counter
  bytes[6] = 0x70 | (v7Seq >>> 8);
  bytes[7] = v7Seq & 0xff;

  // Variant (2 bits) in byte 8
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  return bytesToUUID(bytes);
}

/**
 * Simple hash function for browser fallback
 * Not cryptographically secure - for demo purposes only
 */
function simpleHash(data: Uint8Array, length: number): Uint8Array {
  const result = new Uint8Array(length);
  for (let i = 0; i < data.length; i++) {
    result[i % length] = (result[i % length] + data[i] * 31) & 0xff;
  }
  return result;
}

/**
 * Convert UUID to bytes
 * @param uuid - UUID string
 * @returns Uint8Array of 16 bytes
 */
export { parse as toBytes };

/**
 * Check if UUID is nil (all zeros)
 * @param uuid - UUID string
 * @returns True if nil UUID
 */
export function isNil(uuid: string): boolean {
  return uuid === UUID_NAMESPACES.NIL;
}

/**
 * Get UUID version
 * @param uuid - UUID string
 * @returns Version number (1-7) or null if invalid
 */
export function version(uuid: string): number | null {
  if (!validate(uuid)) return null;
  const versionChar = uuid.charAt(14);
  const v = parseInt(versionChar, 16);
  return v >= 1 && v <= 7 ? v : null;
}
