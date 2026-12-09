/**
 * Hash-based ID Generators
 * MD5, SHA1, SHA256, and custom hash functions
 */

import { hex, hexDecode } from '../utils/base';

/**
 * Simple hash function for browser fallback
 * Not cryptographically secure - for demo purposes
 */
function simpleHash(data: Uint8Array, seed = 0): number {
  let h = seed;
  for (let i = 0; i < data.length; i++) {
    h = ((h << 5) - h + data[i]) | 0;
  }
  return h;
}

/**
 * Get crypto module (Node.js) or null
 * @returns Crypto module or null
 */
function getCrypto(): typeof import('crypto') | null {
  if (typeof process !== 'undefined' && process.versions?.node) {
    return require('crypto');
  }
  return null;
}

/**
 * Convert input to Uint8Array
 * @param data - String or Uint8Array
 * @returns Uint8Array
 */
function toBytes(data: string | Uint8Array): Uint8Array {
  if (typeof data === 'string') {
    return new TextEncoder().encode(data);
  }
  return data;
}

/**
 * Generate MD5 hash
 * @param data - Data to hash
 * @returns MD5 hash string (32 hex characters)
 */
export function md5(data: string | Uint8Array): string {
  const bytes = toBytes(data);
  const crypto = getCrypto();
  
  if (crypto) {
    return crypto.createHash('md5').update(Buffer.from(bytes)).digest('hex');
  }
  
  // Browser fallback - simple hash (NOT real MD5)
  const hash1 = simpleHash(bytes, 0);
  const hash2 = simpleHash(bytes, 1);
  const combined = new Uint8Array(16);
  
  for (let i = 0; i < 8; i++) {
    combined[i] = (hash1 >>> (i * 4)) & 0xff;
    combined[i + 8] = (hash2 >>> (i * 4)) & 0xff;
  }
  
  return hex(combined);
}

/**
 * Generate SHA1 hash
 * @param data - Data to hash
 * @returns SHA1 hash string (40 hex characters)
 */
export function sha1(data: string | Uint8Array): string {
  const bytes = toBytes(data);
  const crypto = getCrypto();
  
  if (crypto) {
    return crypto.createHash('sha1').update(Buffer.from(bytes)).digest('hex');
  }
  
  // Browser fallback - simple hash (NOT real SHA1)
  const hash1 = simpleHash(bytes, 0);
  const hash2 = simpleHash(bytes, 1);
  const hash3 = simpleHash(bytes, 2);
  const hash4 = simpleHash(bytes, 3);
  const hash5 = simpleHash(bytes, 4);
  
  const parts = [
    (hash1 >>> 0).toString(16).padStart(8, '0'),
    (hash2 >>> 0).toString(16).padStart(8, '0'),
    (hash3 >>> 0).toString(16).padStart(8, '0'),
    (hash4 >>> 0).toString(16).padStart(8, '0'),
    (hash5 >>> 0).toString(16).padStart(8, '0'),
  ];
  
  return parts.join('');
}

/**
 * Generate SHA256 hash
 * @param data - Data to hash
 * @param length - Optional length to truncate to
 * @returns SHA256 hash string (64 hex characters, or truncated)
 */
export function sha256(data: string | Uint8Array, length?: number): string {
  const bytes = toBytes(data);
  const crypto = getCrypto();
  
  let result: string;
  
  if (crypto) {
    result = crypto.createHash('sha256').update(Buffer.from(bytes)).digest('hex');
  } else {
    // Browser fallback - simple hash (NOT real SHA256)
    const hashes: number[] = [];
    for (let i = 0; i < 8; i++) {
      hashes.push(simpleHash(bytes, i));
    }
    
    const parts = hashes.map(h => (h >>> 0).toString(16).padStart(8, '0'));
    result = parts.join('') + parts.join(''); // 64 chars
  }
  
  if (length && length < result.length) {
    return result.slice(0, length);
  }
  
  return result;
}

/**
 * Generate hash with specified algorithm
 * @param data - Data to hash
 * @param algorithm - Hash algorithm ('md5', 'sha1', 'sha256')
 * @param length - Optional length to truncate to
 * @returns Hash string
 */
export function hash(
  data: string | Uint8Array,
  algorithm: 'md5' | 'sha1' | 'sha256',
  length?: number
): string {
  switch (algorithm) {
    case 'md5': {
      const md5Result = md5(data);
      return length ? md5Result.slice(0, length) : md5Result;
    }
    case 'sha1': {
      const sha1Result = sha1(data);
      return length ? sha1Result.slice(0, length) : sha1Result;
    }
    case 'sha256':
      return sha256(data, length);
    default:
      throw new Error(`Unsupported algorithm: ${algorithm}`);
  }
}

/**
 * Generate hash-based UUID (v3 or v5 style)
 * @param data - Data to hash
 * @param namespace - Namespace UUID
 * @param algorithm - 'md5' for v3, 'sha1' for v5
 * @returns UUID string
 */
export function hashUuid(
  data: string,
  namespace: string,
  algorithm: 'md5' | 'sha1'
): string {
  const nsBytes = hexDecode(namespace.replace(/-/g, ''));
  const dataBytes = toBytes(data);
  
  const combined = new Uint8Array(nsBytes.length + dataBytes.length);
  combined.set(nsBytes);
  combined.set(dataBytes, nsBytes.length);
  
  let hashResult: string;
  let version: number;
  
  if (algorithm === 'md5') {
    hashResult = md5(combined);
    version = 3;
  } else {
    hashResult = sha1(combined);
    version = 5;
  }
  
  const bytes = hexDecode(hashResult.slice(0, 32));
  
  // Set version and variant bits
  bytes[6] = (bytes[6] & 0x0f) | (version << 4);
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
 * Generate content hash ID (short hash)
 * @param content - Content to hash
 * @param length - Length of hash (default: 12)
 * @returns Short hash string
 */
export function contentHash(content: string, length = 12): string {
  return sha256(content, length);
}

/**
 * Generate checksum for data
 * @param data - Data to checksum
 * @returns Checksum string
 */
export function checksum(data: string | Uint8Array): string {
  const bytes = toBytes(data);
  let sum = 0;
  for (let i = 0; i < bytes.length; i++) {
    sum = (sum + bytes[i]) % 256;
  }
  return sum.toString(16).padStart(2, '0');
}

/**
 * Verify checksum
 * @param data - Data to verify
 * @param expected - Expected checksum
 * @returns True if valid
 */
export function verifyChecksum(data: string | Uint8Array, expected: string): boolean {
  return checksum(data) === expected;
}
