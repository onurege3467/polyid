/**
 * polyid
 * Comprehensive TypeScript ID generation library
 * 
 * @packageDocumentation
 * @module polyid
 */

// Main ID object
export { id as default, id } from './id';

// Re-export everything for tree-shaking
export * from './id';

// Re-export types
export type { SnowflakeOptions, DecodedSnowflake, Snowflake } from './generators/snowflake';
export type { CustomOptions, CustomGenerator } from './generators/custom';

// Version
export const VERSION = '1.0.0';

// Library metadata
export const metadata = {
  name: 'polyid',
  version: VERSION,
  description: 'Comprehensive TypeScript ID generation library with 30+ formats',
  formats: [
    'uuid-v1', 'uuid-v3', 'uuid-v4', 'uuid-v5', 'uuid-v6', 'uuid-v7',
    'nanoid', 'short-id',
    'base32', 'base36', 'base58', 'base62', 'base64', 'base64url',
    'ulid', 'ksuid',
    'snowflake', 'sonyflake', 'discordflake',
    'objectid', 'pushid',
    'ordered-uuid', 'comb-guid',
    'cuid', 'cuid2',
    'stripe-id',
    'md5', 'sha1', 'sha256', 'sha512',
    'token', 'secret', 'password',
    'timestamp', 'sequence',
    'custom',
  ],
};

// Plugins
export * from './plugins/zero-helper';
export * from './plugins/zero-queue';
export * from './plugins/zero-config';
