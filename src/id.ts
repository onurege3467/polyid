/**
 * Main ID Object
 * Central export of all ID generators
 */

// UUID family
import {
  v1 as uuidv1,
  v3 as uuidv3,
  v4 as uuidv4,
  v5 as uuidv5,
  v6 as uuidv6,
  v7 as uuidv7,
  validate as validateUuid,
  parse as parseUuid,
  UUID_NAMESPACES,
} from './generators/uuid';

// Short & URL-safe
import { generate as generateNanoid, validate as validateNanoid } from './generators/nanoid';
import { generate as generateShort, validate as validateShort } from './generators/short';
import {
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
  generateBase32,
  generateBase36,
  generateBase58,
  generateBase62,
  generateBase64,
  generateBase64url,
} from './generators/base';

// Sortable / Database
import { generate as generateUlid, generateMonotonic as generateUlidMonotonic, decode as decodeUlid, validate as validateUlid } from './generators/ulid';
import { generate as generateKsuid, decode as decodeKsuid, validate as validateKsuid } from './generators/ksuid';
import { Snowflake, generate as generateSnowflake, decode as decodeSnowflake, validate as validateSnowflake } from './generators/snowflake';
import { generate as generateSonyflake, decode as decodeSonyflake, validate as validateSonyflake } from './generators/sonyflake';
import { generate as generateDiscordflake, decode as decodeDiscordflake } from './generators/discordflake';
import { generate as generateObjectId, generateBytes as generateObjectIdBytes, decode as decodeObjectId, validate as validateObjectId, isValid as isObjectIdValid } from './generators/objectid';
import { generate as generatePushId, decode as decodePushId } from './generators/pushid';
import { generate as generateOrdered, decode as decodeOrdered, validate as validateOrdered } from './generators/ordered';
import { generate as generateComb, decode as decodeComb, validate as validateComb } from './generators/comb';

// Secure / Collision-resistant
import { generate as generateCuid, slug as generateCuidSlug, validate as validateCuid } from './generators/cuid';
import { generate as generateCuid2, validate as validateCuid2 } from './generators/cuid2';

// Platform-style
import { generate as generateStripe, STRIPE_PREFIXES, customer as stripeCustomer, product as stripeProduct, price as stripePrice, subscription as stripeSubscription, paymentIntent as stripePaymentIntent, account as stripeAccount, validate as validateStripe } from './generators/stripe';

// Hash-based
import { md5, sha1, sha256, sha512, hash as customHash, contentHash, checksum, verifyChecksum } from './generators/hash';

// Tokens & Secrets
import { token, secret, password, pronounceable, memorable, numeric, alphabetic, safe, apiKey, uuidLike } from './generators/token';

// Timestamp
import { generate as generateTimestamp, iso, epoch, sequence, timeOrdered, sortable } from './generators/timestamp';

// Custom builder
import { create as createCustomId, createPrefixed, createTimestamped, createNumeric, createSafe } from './generators/custom';

// Utilities
import { randomBytes, randomInt } from './utils/random';
import { isUUID, isULID, isObjectId, isNanoID, isCUID, isCUID2, isSnowflake, isStripeID, isHash, isHex, isNumeric, isAlphanumeric, isBase32, isBase58, isBase62 } from './utils/validate';
import { now, EPOCHS } from './utils/time';
import { hex, hexDecode } from './utils/base';

/**
 * Main ID object with all generators
 */
export const id = {
  // UUID family
  uuid: {
    v1: uuidv1,
    v3: uuidv3,
    v4: uuidv4,
    v5: uuidv5,
    v6: uuidv6,
    v7: uuidv7,
    validate: validateUuid,
    parse: parseUuid,
    namespaces: UUID_NAMESPACES,
  },

  // Short & URL-safe
  nanoid: generateNanoid,
  short: generateShort,
  
  // Base encodings
  base32: generateBase32,
  base32Decode,
  base36: generateBase36,
  base36Decode,
  base58: generateBase58,
  base58Decode,
  base62: generateBase62,
  base62Decode,
  base64: generateBase64,
  base64Decode,
  base64url: generateBase64url,
  base64urlDecode,

  // Sortable / Database
  ulid: generateUlid,
  ulidMonotonic: generateUlidMonotonic,
  ksuid: generateKsuid,
  snowflake: generateSnowflake,
  sonyflake: generateSonyflake,
  discordflake: generateDiscordflake,
  objectid: generateObjectId,
  objectidBytes: generateObjectIdBytes,
  pushid: generatePushId,
  ordered: generateOrdered,
  comb: generateComb,

  // Secure / Collision-resistant
  cuid: generateCuid,
  cuidSlug: generateCuidSlug,
  cuid2: generateCuid2,

  // Platform-style
  stripe: generateStripe,
  stripePrefixes: STRIPE_PREFIXES,
  stripeCustomer,
  stripeProduct,
  stripePrice,
  stripeSubscription,
  stripePaymentIntent,
  stripeAccount,

  // Hash-based
  md5,
  sha1,
  sha256,
  sha512,
  hash: customHash,
  contentHash,
  checksum,
  verifyChecksum,

  // Tokens & Secrets
  token,
  secret,
  password,
  pronounceable,
  memorable,
  numeric,
  alphabetic,
  safe,
  apiKey,
  uuidLike,

  // Timestamp
  timestamp: generateTimestamp,
  iso,
  epoch,
  sequence,
  timeOrdered,
  sortable,

  // Custom builder
  custom: createCustomId,
  customPrefixed: createPrefixed,
  customTimestamped: createTimestamped,
  customNumeric: createNumeric,
  customSafe: createSafe,

  // Utilities
  randomBytes,
  randomInt,
  now,
  epochs: EPOCHS,
  hex,
  hexDecode,

  // Validation
  validate: {
    uuid: validateUuid,
    nanoid: validateNanoid,
    short: validateShort,
    ulid: validateUlid,
    ksuid: validateKsuid,
    snowflake: validateSnowflake,
    sonyflake: validateSonyflake,
    objectid: validateObjectId,
    ordered: validateOrdered,
    comb: validateComb,
    cuid: validateCuid,
    cuid2: validateCuid2,
    stripe: validateStripe,
    isUUID,
    isULID,
    isObjectId,
    isNanoID,
    isCUID,
    isCUID2,
    isSnowflake,
    isStripeID,
    isHash,
    isHex,
    isNumeric,
    isAlphanumeric,
    isBase32,
    isBase58,
    isBase62,
  },

  // Decoding
  decode: {
    ulid: decodeUlid,
    ksuid: decodeKsuid,
    snowflake: decodeSnowflake,
    sonyflake: decodeSonyflake,
    discordflake: decodeDiscordflake,
    objectid: decodeObjectId,
    pushid: decodePushId,
    ordered: decodeOrdered,
    comb: decodeComb,
    uuid: parseUuid,
  },
};

// Default export
export default id;

// Named exports for tree-shaking
export {
  // UUID
  uuidv1,
  uuidv3,
  uuidv4,
  uuidv5,
  uuidv6,
  uuidv7,
  validateUuid,
  parseUuid,
  UUID_NAMESPACES,

  // NanoID
  generateNanoid,
  validateNanoid,

  // Short
  generateShort,
  validateShort,

  // Base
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

  // ULID
  generateUlid,
  generateUlidMonotonic,
  decodeUlid,
  validateUlid,

  // KSUID
  generateKsuid,
  decodeKsuid,
  validateKsuid,

  // Snowflake
  Snowflake,
  generateSnowflake,
  decodeSnowflake,
  validateSnowflake,

  // Sonyflake
  generateSonyflake,
  decodeSonyflake,
  validateSonyflake,

  // Discordflake
  generateDiscordflake,
  decodeDiscordflake,

  // ObjectId
  generateObjectId,
  generateObjectIdBytes,
  decodeObjectId,
  validateObjectId,
  isObjectIdValid,

  // PushId
  generatePushId,
  decodePushId,

  // Ordered
  generateOrdered,
  decodeOrdered,
  validateOrdered,

  // COMB
  generateComb,
  decodeComb,
  validateComb,

  // CUID
  generateCuid,
  generateCuidSlug,
  validateCuid,

  // CUID2
  generateCuid2,
  validateCuid2,

  // Stripe
  generateStripe,
  STRIPE_PREFIXES,
  stripeCustomer,
  stripeProduct,
  stripePrice,
  stripeSubscription,
  stripePaymentIntent,
  stripeAccount,
  validateStripe,

  // Hash
  md5,
  sha1,
  sha256,
  sha512,
  customHash,
  contentHash,
  checksum,
  verifyChecksum,

  // Tokens
  token,
  secret,
  password,
  pronounceable,
  memorable,
  numeric,
  alphabetic,
  safe,
  apiKey,
  uuidLike,

  // Timestamp
  generateTimestamp,
  iso,
  epoch,
  sequence,
  timeOrdered,
  sortable,

  // Custom
  createCustomId,
  createPrefixed,
  createTimestamped,
  createNumeric,
  createSafe,

  // Utilities
  randomBytes,
  randomInt,
  now,
  EPOCHS,
  hex,
  hexDecode,

  // Validation
  isUUID,
  isULID,
  isObjectId,
  isNanoID,
  isCUID,
  isCUID2,
  isSnowflake,
  isStripeID,
  isHash,
  isHex,
  isNumeric,
  isAlphanumeric,
  isBase32,
  isBase58,
  isBase62,
};
