/**
 * Base Encoding Generators
 * Re-export from utils/base with ID-specific wrappers
 */

export {
  base32,
  base32Decode,
  base36,
  base36Decode,
  base58,
  base58Decode,
  base62,
  base62Decode,
  base64,
  base64Decode,
  base64url,
  base64urlDecode,
  hex,
  hexDecode,
} from '../utils/base';

import { randomBytes } from '../utils/random';
import { base32, base36, base58, base62, base64, base64url } from '../utils/base';

/**
 * Generate random ID using base32 encoding
 * @param bytes - Number of random bytes (default: 16)
 * @returns Base32 encoded string
 */
export function generateBase32(bytes = 16): string {
  return base32(randomBytes(bytes));
}

/**
 * Generate random ID using base36 encoding
 * @param bytes - Number of random bytes (default: 16)
 * @returns Base36 encoded string
 */
export function generateBase36(bytes = 16): string {
  return base36(randomBytes(bytes));
}

/**
 * Generate random ID using base58 encoding
 * @param bytes - Number of random bytes (default: 16)
 * @returns Base58 encoded string
 */
export function generateBase58(bytes = 16): string {
  return base58(randomBytes(bytes));
}

/**
 * Generate random ID using base62 encoding
 * @param bytes - Number of random bytes (default: 16)
 * @returns Base62 encoded string
 */
export function generateBase62(bytes = 16): string {
  return base62(randomBytes(bytes));
}

/**
 * Generate random ID using base64 encoding
 * @param bytes - Number of random bytes (default: 16)
 * @returns Base64 encoded string
 */
export function generateBase64(bytes = 16): string {
  return base64(randomBytes(bytes));
}

/**
 * Generate random ID using base64url encoding
 * @param bytes - Number of random bytes (default: 16)
 * @returns Base64URL encoded string
 */
export function generateBase64url(bytes = 16): string {
  return base64url(randomBytes(bytes));
}

/**
 * Validate base32 string
 * @param str - String to validate
 * @returns True if valid
 */
export function validateBase32(str: string): boolean {
  return /^[0-9A-VWYZ]+$/i.test(str);
}

/**
 * Validate base36 string
 * @param str - String to validate
 * @returns True if valid
 */
export function validateBase36(str: string): boolean {
  return /^[0-9a-z]+$/i.test(str);
}

/**
 * Validate base58 string
 * @param str - String to validate
 * @returns True if valid
 */
export function validateBase58(str: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]+$/.test(str);
}

/**
 * Validate base62 string
 * @param str - String to validate
 * @returns True if valid
 */
export function validateBase62(str: string): boolean {
  return /^[0-9A-Za-z]+$/.test(str);
}

/**
 * Validate base64 string
 * @param str - String to validate
 * @returns True if valid
 */
export function validateBase64(str: string): boolean {
  return /^[A-Za-z0-9+/]*={0,2}$/.test(str) && str.length % 4 === 0;
}

/**
 * Validate base64url string
 * @param str - String to validate
 * @returns True if valid
 */
export function validateBase64url(str: string): boolean {
  return /^[A-Za-z0-9_-]*$/.test(str);
}
