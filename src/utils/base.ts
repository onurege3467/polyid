/**
 * Base encoding/decoding utilities
 * Supports: base32 (Crockford), base36, base58, base62, base64, base64url
 */

// Crockford's Base32 alphabet (case-insensitive, excludes I, L, O, U)
const BASE32_CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const BASE32_DECODE_MAP: Record<string, number> = {};
for (let i = 0; i < BASE32_CROCKFORD.length; i++) {
  BASE32_DECODE_MAP[BASE32_CROCKFORD[i]] = i;
  BASE32_DECODE_MAP[BASE32_CROCKFORD[i].toLowerCase()] = i;
}
// Aliases for readability
BASE32_DECODE_MAP['I'] = 1;
BASE32_DECODE_MAP['i'] = 1;
BASE32_DECODE_MAP['L'] = 1;
BASE32_DECODE_MAP['l'] = 1;
BASE32_DECODE_MAP['O'] = 0;
BASE32_DECODE_MAP['o'] = 0;

// Base58 alphabet (Bitcoin, excludes 0, O, I, l)
const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const BASE58_DECODE_MAP: Record<string, number> = {};
for (let i = 0; i < BASE58_ALPHABET.length; i++) {
  BASE58_DECODE_MAP[BASE58_ALPHABET[i]] = i;
}

// Base62 alphabet (0-9, a-z, A-Z)
const BASE62_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const BASE62_DECODE_MAP: Record<string, number> = {};
for (let i = 0; i < BASE62_ALPHABET.length; i++) {
  BASE62_DECODE_MAP[BASE62_ALPHABET[i]] = i;
}

// Base64 alphabet
const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/**
 * Encode bytes to Base32 (Crockford)
 * @param bytes - Uint8Array to encode
 * @returns Base32 string
 */
export function base32(bytes: Uint8Array): string {
  if (bytes.length === 0) return '';
  
  let result = '';
  let bits = 0;
  let value = 0;
  
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    
    while (bits >= 5) {
      result += BASE32_CROCKFORD[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  
  if (bits > 0) {
    result += BASE32_CROCKFORD[(value << (5 - bits)) & 31];
  }
  
  return result;
}

/**
 * Decode Base32 (Crockford) string to bytes
 * @param str - Base32 string
 * @returns Uint8Array
 */
export function base32Decode(str: string): Uint8Array {
  if (str.length === 0) return new Uint8Array(0);
  
  const chars = str.toUpperCase().replace(/[^0-9A-Z]/g, '');
  const bytes: number[] = [];
  let bits = 0;
  let value = 0;
  
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const val = BASE32_DECODE_MAP[char];
    if (val === undefined) continue;
    
    value = (value << 5) | val;
    bits += 5;
    
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  
  return new Uint8Array(bytes);
}

/**
 * Encode bytes to Base36 (0-9, a-z)
 * @param bytes - Uint8Array to encode
 * @returns Base36 string
 */
export function base36(bytes: Uint8Array): string {
  if (bytes.length === 0) return '';
  
  // Convert bytes to BigInt for arbitrary precision
  let value = BigInt(0);
  for (let i = 0; i < bytes.length; i++) {
    value = (value << BigInt(8)) | BigInt(bytes[i]);
  }
  
  if (value === BigInt(0)) return '0';
  
  let result = '';
  while (value > BigInt(0)) {
    result = (value % BigInt(36)).toString(36) + result;
    value = value / BigInt(36);
  }
  
  return result;
}

/**
 * Decode Base36 string to bytes
 * @param str - Base36 string
 * @returns Uint8Array
 */
export function base36Decode(str: string): Uint8Array {
  if (str.length === 0) return new Uint8Array(0);
  
  let value = BigInt(0);
  for (let i = 0; i < str.length; i++) {
    const char = str[i].toLowerCase();
    const digit = parseInt(char, 36);
    if (isNaN(digit)) throw new Error(`Invalid base36 character: ${char}`);
    value = value * BigInt(36) + BigInt(digit);
  }
  
  const bytes: number[] = [];
  while (value > BigInt(0)) {
    bytes.unshift(Number(value & BigInt(0xff)));
    value = value >> BigInt(8);
  }
  
  return new Uint8Array(bytes);
}

/**
 * Encode bytes to Base58 (Bitcoin alphabet)
 * @param bytes - Uint8Array to encode
 * @returns Base58 string
 */
export function base58(bytes: Uint8Array): string {
  if (bytes.length === 0) return '';
  
  // Count leading zeros
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) {
    zeros++;
  }
  
  // Convert to BigInt
  let value = BigInt(0);
  for (let i = zeros; i < bytes.length; i++) {
    value = (value << BigInt(8)) | BigInt(bytes[i]);
  }
  
  // Encode
  let result = '';
  while (value > BigInt(0)) {
    result = BASE58_ALPHABET[Number(value % BigInt(58))] + result;
    value = value / BigInt(58);
  }
  
  // Add leading '1's for zeros
  return '1'.repeat(zeros) + result;
}

/**
 * Decode Base58 string to bytes
 * @param str - Base58 string
 * @returns Uint8Array
 */
export function base58Decode(str: string): Uint8Array {
  if (str.length === 0) return new Uint8Array(0);
  
  // Count leading '1's (represent zeros)
  let zeros = 0;
  while (zeros < str.length && str[zeros] === '1') {
    zeros++;
  }
  
  // Decode
  let value = BigInt(0);
  for (let i = zeros; i < str.length; i++) {
    const char = str[i];
    const val = BASE58_DECODE_MAP[char];
    if (val === undefined) throw new Error(`Invalid base58 character: ${char}`);
    value = value * BigInt(58) + BigInt(val);
  }
  
  // Convert to bytes
  const bytes: number[] = new Array(zeros).fill(0);
  while (value > BigInt(0)) {
    bytes.push(Number(value & BigInt(0xff)));
    value = value >> BigInt(8);
  }
  
  return new Uint8Array(bytes.reverse());
}

/**
 * Encode bytes to Base62 (0-9, A-Z, a-z)
 * @param bytes - Uint8Array to encode
 * @returns Base62 string
 */
export function base62(bytes: Uint8Array): string {
  if (bytes.length === 0) return '';
  
  let value = BigInt(0);
  for (let i = 0; i < bytes.length; i++) {
    value = (value << BigInt(8)) | BigInt(bytes[i]);
  }
  
  if (value === BigInt(0)) return '0';
  
  let result = '';
  while (value > BigInt(0)) {
    result = BASE62_ALPHABET[Number(value % BigInt(62))] + result;
    value = value / BigInt(62);
  }
  
  return result;
}

/**
 * Decode Base62 string to bytes
 * @param str - Base62 string
 * @returns Uint8Array
 */
export function base62Decode(str: string): Uint8Array {
  if (str.length === 0) return new Uint8Array(0);
  
  let value = BigInt(0);
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const val = BASE62_DECODE_MAP[char];
    if (val === undefined) throw new Error(`Invalid base62 character: ${char}`);
    value = value * BigInt(62) + BigInt(val);
  }
  
  const bytes: number[] = [];
  while (value > BigInt(0)) {
    bytes.unshift(Number(value & BigInt(0xff)));
    value = value >> BigInt(8);
  }
  
  return new Uint8Array(bytes);
}

/**
 * Encode bytes to Base64
 * @param bytes - Uint8Array to encode
 * @returns Base64 string
 */
export function base64(bytes: Uint8Array): string {
  if (bytes.length === 0) return '';
  
  let result = '';
  let bits = 0;
  let value = 0;
  
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    
    while (bits >= 6) {
      result += BASE64_ALPHABET[(value >>> (bits - 6)) & 63];
      bits -= 6;
    }
  }
  
  if (bits > 0) {
    result += BASE64_ALPHABET[(value << (6 - bits)) & 63];
  }
  
  // Add padding
  while (result.length % 4 !== 0) {
    result += '=';
  }
  
  return result;
}

/**
 * Decode Base64 string to bytes
 * @param str - Base64 string
 * @returns Uint8Array
 */
export function base64Decode(str: string): Uint8Array {
  if (str.length === 0) return new Uint8Array(0);
  
  const clean = str.replace(/[^A-Za-z0-9+/]/g, '');
  const bytes: number[] = [];
  let bits = 0;
  let value = 0;
  
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    const val = BASE64_ALPHABET.indexOf(char);
    if (val === -1) continue;
    
    value = (value << 6) | val;
    bits += 6;
    
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  
  return new Uint8Array(bytes);
}

/**
 * Encode bytes to Base64URL (URL-safe base64)
 * @param bytes - Uint8Array to encode
 * @returns Base64URL string
 */
export function base64url(bytes: Uint8Array): string {
  return base64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

/**
 * Decode Base64URL string to bytes
 * @param str - Base64URL string
 * @returns Uint8Array
 */
export function base64urlDecode(str: string): Uint8Array {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const padding = (4 - (normalized.length % 4)) % 4;
  return base64Decode(normalized + '='.repeat(padding));
}

/**
 * Convert bytes to hexadecimal string
 * @param bytes - Uint8Array to encode
 * @returns Hex string
 */
const HEX_TABLE: string[] = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));

export function hex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += HEX_TABLE[bytes[i]];
  return out;
}

/**
 * Decode hexadecimal string to bytes
 * @param str - Hex string
 * @returns Uint8Array
 */
export function hexDecode(str: string): Uint8Array {
  const clean = str.replace(/[^0-9a-fA-F]/g, '');
  if (clean.length % 2 !== 0) {
    throw new Error('Hex string must have even length');
  }
  
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.substring(i, i + 2), 16);
  }
  return bytes;
}
