/**
 * Validation utilities for ID formats
 */

/**
 * Validate UUID format (any version)
 * @param uuid - UUID string to validate
 * @returns True if valid UUID format
 */
export function isUUID(uuid: string): boolean {
  const pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return pattern.test(uuid);
}

/**
 * Validate UUID version specifically
 * @param uuid - UUID string to validate
 * @param version - Expected version (1-7)
 * @returns True if valid UUID with specified version
 */
export function isUUIDVersion(uuid: string, version: number): boolean {
  if (!isUUID(uuid)) return false;
  const versionChar = uuid.charAt(14);
  return versionChar === version.toString();
}

/**
 * Validate ULID format
 * @param ulid - ULID string to validate
 * @returns True if valid ULID
 */
export function isULID(ulid: string): boolean {
  const pattern = /^[0-9A-Z]{26}$/i;
  if (!pattern.test(ulid)) return false;
  // First character must be <= 7 (timestamp is 48 bits = 10 base32 chars, max 7ZZZZZZZZZ)
  const firstChar = ulid.charAt(0).toUpperCase();
  return firstChar <= '7';
}

/**
 * Validate KSUID format
 * @param ksuid - KSUID string to validate
 * @returns True if valid KSUID
 */
export function isKSUID(ksuid: string): boolean {
  const pattern = /^[0-9A-Z]{27}$/i;
  if (!pattern.test(ksuid)) return false;
  // KSUID uses base62, so any alphanumeric is valid
  return true;
}

/**
 * Validate MongoDB ObjectId format
 * @param oid - ObjectId string to validate
 * @returns True if valid ObjectId
 */
export function isObjectId(oid: string): boolean {
  return /^[0-9a-f]{24}$/i.test(oid);
}

/**
 * Validate NanoID format
 * @param nanoid - NanoID string to validate
 * @param alphabet - Optional alphabet to check against
 * @returns True if valid NanoID
 */
export function isNanoID(nanoid: string, alphabet?: string): boolean {
  if (nanoid.length < 1) return false;
  if (alphabet) {
    const chars = new Set(alphabet);
    return nanoid.split('').every(c => chars.has(c));
  }
  // Default URL-safe alphabet: A-Za-z0-9_- (64 chars)
  const pattern = /^[A-Za-z0-9_-]+$/;
  return pattern.test(nanoid);
}

/**
 * Validate CUID format
 * @param cuid - CUID string to validate
 * @returns True if valid CUID
 */
export function isCUID(cuid: string): boolean {
  // CUID starts with 'c' and is 25 characters
  return /^c[0-9a-z]{24}$/.test(cuid);
}

/**
 * Validate CUID2 format
 * @param cuid2 - CUID2 string to validate
 * @returns True if valid CUID2
 */
export function isCUID2(cuid2: string): boolean {
  // CUID2 is variable length (typically 24-32 chars), lowercase only
  return /^[0-9a-z]{24,32}$/.test(cuid2);
}

/**
 * Validate Base32 format (Crockford)
 * @param str - String to validate
 * @returns True if valid Base32
 */
export function isBase32(str: string): boolean {
  return /^[0-9A-VWYZ]+$/i.test(str.replace(/[ILOU]/gi, ''));
}

/**
 * Validate Base58 format
 * @param str - String to validate
 * @returns True if valid Base58
 */
export function isBase58(str: string): boolean {
  // Base58 excludes 0, O, I, l
  return /^[1-9A-HJ-NP-Za-km-z]+$/.test(str);
}

/**
 * Validate Base62 format
 * @param str - String to validate
 * @returns True if valid Base62
 */
export function isBase62(str: string): boolean {
  return /^[0-9A-Za-z]+$/.test(str);
}

/**
 * Validate hexadecimal string
 * @param str - String to validate
 * @param length - Optional expected length (must be even)
 * @returns True if valid hex
 */
export function isHex(str: string, length?: number): boolean {
  if (length !== undefined && str.length !== length) return false;
  if (str.length % 2 !== 0) return false;
  return /^[0-9a-f]+$/i.test(str);
}

/**
 * Validate numeric string
 * @param str - String to validate
 * @returns True if numeric
 */
export function isNumeric(str: string): boolean {
  return /^[0-9]+$/.test(str);
}

/**
 * Validate alphanumeric string
 * @param str - String to validate
 * @returns True if alphanumeric
 */
export function isAlphanumeric(str: string): boolean {
  return /^[0-9a-zA-Z]+$/.test(str);
}

/**
 * Validate Snowflake ID format (numeric string)
 * @param id - ID to validate
 * @returns True if valid snowflake format
 */
export function isSnowflake(id: string): boolean {
  // Snowflakes are 64-bit integers, typically 17-20 digits
  return /^[0-9]{17,20}$/.test(id);
}

/**
 * Validate Stripe ID format
 * @param id - ID to validate
 * @param prefix - Optional prefix to check (e.g., 'cus_', 'prod_')
 * @returns True if valid Stripe ID format
 */
export function isStripeID(id: string, prefix?: string): boolean {
  if (prefix) {
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`^${escaped}[0-9a-zA-Z]+$`);
    return pattern.test(id);
  }
  // Generic Stripe ID: prefix_alphanumeric
  return /^[a-z]+_[0-9a-zA-Z]+$/.test(id);
}

/**
 * Validate hash format (MD5, SHA1, SHA256)
 * @param hash - Hash string to validate
 * @param algorithm - Algorithm name
 * @returns True if valid hash format
 */
export function isHash(hash: string, algorithm: 'md5' | 'sha1' | 'sha256' | 'sha512'): boolean {
  const lengths = { md5: 32, sha1: 40, sha256: 64, sha512: 128 };
  return isHex(hash, lengths[algorithm]);
}

/**
 * Validate URL-safe string
 * @param str - String to validate
 * @returns True if URL-safe
 */
export function isUrlSafe(str: string): boolean {
  return /^[A-Za-z0-9_.~-]*$/.test(str);
}

/**
 * Generic validation function
 * @param id - ID to validate
 * @param pattern - RegExp pattern or array of patterns
 * @returns True if matches pattern
 */
export function matches(id: string, pattern: RegExp | RegExp[]): boolean {
  if (Array.isArray(pattern)) {
    return pattern.some(p => p.test(id));
  }
  return pattern.test(id);
}

/**
 * Get validation errors for an ID
 * @param id - ID to check
 * @param checks - Array of validation functions
 * @returns Array of error messages
 */
export function getValidationErrors(
  id: string,
  checks: Array<{ name: string; test: (id: string) => boolean }>
): string[] {
  const errors: string[] = [];
  for (const check of checks) {
    if (!check.test(id)) {
      errors.push(`Failed ${check.name} validation`);
    }
  }
  return errors;
}
