/**
 * Hash-based ID Generators
 * MD5, SHA1, SHA256, and custom hash functions
 */

import { hex, hexDecode } from '../utils/base';
import { digest } from '../utils/hashes';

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
 * MD5 hash (32 hex chars).
 * Not for security: MD5 is broken (practical collisions). Use for checksums/UUID v3 only; prefer sha256/sha512.
 */
export function md5(data: string | Uint8Array): string {
  return hex(digest('md5', toBytes(data)));
}

/**
 * SHA-1 hash (40 hex chars).
 * Not for security: SHA-1 is broken (practical collisions). Use for UUID v5/legacy only; prefer sha256/sha512.
 */
export function sha1(data: string | Uint8Array): string {
  return hex(digest('sha1', toBytes(data)));
}

/**
 * SHA-256 hash (64 hex chars, or truncated to `length`).
 * 128-bit collision resistance classically (~85 bits against quantum collision search).
 */
export function sha256(data: string | Uint8Array, length?: number): string {
  const result = hex(digest('sha256', toBytes(data)));
  return length && length < result.length ? result.slice(0, length) : result;
}

/**
 * SHA-512 hash (128 hex chars, or truncated to `length`).
 * 256-bit collision / 512-bit preimage resistance: the conservative post-quantum choice.
 */
export function sha512(data: string | Uint8Array, length?: number): string {
  const result = hex(digest('sha512', toBytes(data)));
  return length && length < result.length ? result.slice(0, length) : result;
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
  algorithm: 'md5' | 'sha1' | 'sha256' | 'sha512',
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
    case 'sha512':
      return sha512(data, length);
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
