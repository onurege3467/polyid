<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/final-lockup-dark.svg">
    <img alt="polyid" src=".github/assets/final-lockup.svg" width="380">
  </picture>
</p>

<p align="center">
  <b>Every ID format you need. One tiny, zero-dependency library.</b><br>
  UUID · NanoID · ULID · KSUID · Snowflake · CUID · ObjectId · and 25+ more
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/polyid"><img src="https://img.shields.io/npm/v/polyid?color=7C3AED&label=npm" alt="npm version"></a>
  <a href="https://github.com/onurege3467/polyid/actions/workflows/ci.yml"><img src="https://github.com/onurege3467/polyid/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://bundlephobia.com/package/polyid"><img src="https://img.shields.io/bundlephobia/minzip/polyid?color=7C3AED&label=size" alt="bundle size"></a>
  <img src="https://img.shields.io/badge/dependencies-0-7C3AED" alt="zero dependencies">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-16131F" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#installation">Install</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#id-formats">Formats</a> ·
  <a href="#security-model">Security</a> ·
  <a href="#benchmarks">Benchmarks</a>
</p>

---

## Features

| | |
|---|---|
| 🧩 **30+ formats** | UUID v1–v7, NanoID, ULID, KSUID, Snowflake, CUID/CUID2, ObjectId, Stripe-style, hashes, tokens… |
| ⚡ **Fast** | Pooled CSPRNG and lookup-table encoding — up to **15M+ IDs/sec** on a single thread |
| 🔐 **Secure** | CSPRNG only, unbiased alphabets, ≥ 256-bit secrets by default ([post-quantum note](#security-model)) |
| 📦 **Zero dependencies** | Native `crypto` APIs only; tree-shakeable ESM + CJS builds |
| 🌐 **Runs everywhere** | Node.js and modern browsers |
| 🛡️ **Typed** | Written in strict TypeScript, ships its own types |

## Installation

```bash
npm install polyid
```

## Quick Start

```typescript
import { id } from 'polyid';

// UUID v4 (random)
id.uuid.v4(); // '550e8400-e29b-41d4-a716-446655440000'

// UUID v7 (time-sortable)
id.uuid.v7(); // '018f1b4e-7b4e-7b4e-7b4e-7b4e7b4e7b4e'

// NanoID (URL-safe)
id.nanoid(); // 'V1StGXR8_Z5jdHi6B-myT'

// ULID (sortable)
id.ulid(); // '01ARZ3NDEKTSV4RRFFQ69G5FAV'

// MongoDB ObjectId
id.objectid(); // '507f1f77bcf86cd799439011'

// Short ID
id.short(); // 'a3fK9z'

// Token
id.token(); // Secure random token
```

## ID Formats

### UUID Family

```typescript
// All UUID versions
id.uuid.v1();  // Time + MAC based
id.uuid.v3('name', id.uuid.namespaces.DNS);  // MD5 namespace
id.uuid.v4();  // Random (most common)
id.uuid.v5('name', id.uuid.namespaces.DNS);  // SHA1 namespace
id.uuid.v6();  // Reordered v1 (sortable)
id.uuid.v7();  // Time-sortable (modern, recommended)

// Validation
id.uuid.validate('550e8400-e29b-41d4-a716-446655440000');
id.uuid.parse('550e8400-e29b-41d4-a716-446655440000'); // Uint8Array
```

### Short & URL-Safe

```typescript
// NanoID (default: 21 chars, URL-safe)
id.nanoid();
id.nanoid(10);  // Custom length
id.nanoid(10, 'abc');  // Custom alphabet

// Short ID (default: 7 chars)
id.short();
id.short(8, 'ABC123');  // Custom length and alphabet

// Base encodings
id.base32();   // Crockford base32
id.base58();   // Bitcoin base58
id.base62();   // 0-9a-zA-Z
id.base64();   // Standard base64
id.base64url(); // URL-safe base64
```

### Sortable / Database IDs

```typescript
// ULID (26 chars, lexicographically sortable)
id.ulid();
id.ulidMonotonic();  // Same-ms ordering guarantee

// KSUID (27 chars, K-sortable)
id.ksuid();

// Twitter Snowflake (distributed — see "Running on multiple nodes" below)
id.snowflake();

// Sonyflake (Sony's version)
id.sonyflake();

// Discord Snowflake
id.discordflake();

// MongoDB ObjectId
id.objectid();
id.objectidBytes();  // Uint8Array

// Firebase PushID
id.pushid();

// Ordered UUID (database-optimized)
id.ordered();

// COMB GUID (SQL Server optimized)
id.comb();
```

#### Running on multiple nodes

Snowflake, Sonyflake and Discord snowflakes reserve a few bits for a node ID. Without one, each
process picks a random node ID, which is safe for a handful of processes but can collide at scale.
Give every process or container its own ID:

```bash
POLYID_NODE_ID=7 node server.js   # snowflake/discordflake: 0–1023, sonyflake: 0–65535
```

Purely random formats (UUID v4/v7, NanoID, ULID, KSUID, CUID2, ObjectId, tokens) need no setup.
If the system clock moves backwards, flake generators keep counting on a logical clock instead of
throwing, so IDs stay unique and ordered.

### Secure / Collision-Resistant

```typescript
// CUID (classic)
id.cuid();      // 25 chars
id.cuidSlug();  // Shorter version

// CUID2 (improved)
id.cuid2();           // Default 24 chars
id.cuid2(32);         // Custom length
```

### Platform-Style

```typescript
// Stripe-style IDs
id.stripe('cus');     // cus_xxx
id.stripe('prod');    // prod_xxx
id.stripe('price');   // price_xxx

// Convenience methods
id.stripeCustomer();   // cus_xxx
id.stripeProduct();    // prod_xxx
id.stripePrice();      // price_xxx
```

### Hash-Based

```typescript
// SHA-256 / SHA-512 (use these for anything security-related)
id.sha256('data');
id.sha256('data', 16);  // Truncated to 16 chars
id.sha512('data');      // 128 hex chars

// MD5 / SHA-1: checksums and UUID v3/v5 only — both are broken for security
id.md5('data');
id.sha1('data');

// Generic hash
id.hash('data', 'sha512');
```

### Tokens & Secrets

```typescript
// API token
id.token();           // 43 chars, URL-safe, 258 bits
id.token(64);         // Custom length
id.token(16, { allowWeak: true }); // below 128 bits must be opted into
id.apiKey('sk');      // 'sk_' + 43 alphanumeric chars (256 bits)

// Secret key
id.secret();          // 64 chars, 413 bits

// Password
id.password();        // 22 chars, mixed, 142 bits
id.password(16);      // Custom length (minimum 64 bits = 11 chars)

// Pronounceable
id.pronounceable();   // Consonant-vowel pattern

// Memorable passphrase
id.memorable();       // 6 words from a 2048-word list (66 bits), e.g. 'elbow-police-august-scare-page-cotton'
id.memorable(8, '_'); // 8 words (88 bits) with underscore

// Character-specific
id.numeric(6);        // Digits only
id.alphabetic(8);     // Letters only
id.safe(10);          // No confusing chars (0, O, 1, I, l)
```

### Timestamp-Based

```typescript
// Timestamp with random suffix
id.timestamp();                              // 1704067200000_a3fK
id.timestamp({ prefix: 'order' });           // order_1704067200000_a3fK
id.timestamp({ format: 'iso' });             // ISO 8601 format

// ISO 8601
id.iso();  // '2024-01-01T00:00:00.000Z'

// Unix epoch
id.epoch();  // '1704067200000'

// Sequential
id.sequence('item');  // item1, item2, item3...
```

### Custom Builder

```typescript
// Create custom ID generator
const orderId = id.custom({
  prefix: 'order',
  separator: '_',
  length: 12,
  timestamp: true,
  format: 'base62',
});

orderId();  // 'order_1704067200000_a3fK9zXqWmP'

// Pre-configured builders
const prefixed = id.customPrefixed('user', 8);
const timestamped = id.customTimestamped('log');
const numeric = id.customNumeric(10);
const safe = id.customSafe(16);
```

## Validation

```typescript
// Validate any format
id.validate.uuid('550e8400-e29b-41d4-a716-446655440000');
id.validate.ulid('01ARZ3NDEKTSV4RRFFQ69G5FAV');
id.validate.nanoid('V1StGXR8_Z5jdHi6B-myT');

// Type checking
id.validate.isUUID(str);
id.validate.isULID(str);
id.validate.isObjectId(str);
id.validate.isCUID(str);
id.validate.isSnowflake(str);
```

## Decoding

```typescript
// Extract information from IDs
id.decode.ulid('01ARZ3NDEKTSV4RRFFQ69G5FAV');
// { timestamp: 1469918176385, random: 'EKTSV4RRFFQ69G5F' }

id.decode.ksuid('0ujtsYcgvSTl8PAuAdqWYSMnLOv');
// { timestamp: 1469918176, payload: Uint8Array }

id.decode.snowflake('1234567890123456789');
// { timestamp, workerId, datacenterId, sequence }

id.decode.objectid('507f1f77bcf86cd799439011');
// { timestamp, machineId, processId, counter }
```

## Utilities

```typescript
// Random bytes
id.randomBytes(16);  // Uint8Array

// Current timestamp
id.now();  // Unix timestamp in ms

// Epochs
id.epochs.UNIX;      // 0
id.epochs.TWITTER;   // 1288834974657
id.epochs.DISCORD;   // 1420070400000

// Hex encoding
id.hex(new Uint8Array([1, 2, 3]));  // '010203'
id.hexDecode('010203');  // Uint8Array
```

## Tree-Shaking

Import only what you need:

```typescript
// Import specific generators
import { uuidv4, nanoid, ulid } from 'polyid';

uuidv4();
nanoid();
ulid();
```

## Plugins

### Zero-Helper

```typescript
import { useIdGenerator } from 'polyid';
import { id } from 'polyid';

useIdGenerator(zh, {
  table: 'users',
  column: 'id',
  generator: id.uuid.v7,
});
```

### Zero-Queue

```typescript
import { useQueueIdGenerator } from 'polyid';
import { id } from 'polyid';

useQueueIdGenerator(queue, id.ulid);
```

## Security model

All randomness comes from the platform CSPRNG (`crypto.getRandomValues` / `node:crypto`); polyid throws instead of
falling back to `Math.random`. Characters are picked with rejection sampling, so every alphabet is uniform.
Hashes are real MD5/SHA-1/SHA-256/SHA-512 on every runtime (pure-JS fallback, verified against `node:crypto`).

**Post-quantum note.** polyid uses no public-key cryptography, so Shor's algorithm does not apply. Grover's
algorithm roughly halves the bits of a guessable secret, so machine secrets default to **≥ 256 bits**
(≥ 128 bits against a quantum attacker). Shorter secrets throw unless you pass `{ allowWeak: true }`.

| Function | Default | Classical | Quantum (Grover) | Use for |
|---|---|---:|---:|---|
| `secret()` | 64 chars | 413 bits | 206 bits | signing keys, encryption secrets |
| `token()` | 43 chars | 258 bits | 129 bits | session / API tokens |
| `apiKey(prefix)` | 43 chars | 256 bits | 128 bits | API keys |
| `password()` | 22 chars | 142 bits | 71 bits | generated passwords (min 64 bits) |
| `memorable()` | 6 words | 66 bits | 33 bits | human-typed passphrases; use 8+ words for 88+ bits |
| `uuid.v4()` | — | 122 bits | 61 bits | identifiers, **not** secrets |
| `sha512()` | — | 256-bit collision | ~170-bit collision | integrity, fingerprints |
| `sha256()` | — | 128-bit collision | ~85-bit collision | integrity, fingerprints |
| `md5()`, `sha1()` | — | broken | broken | checksums, UUID v3/v5 only |

IDs (UUID, ULID, snowflake, …) are identifiers, not secrets: time-based formats reveal when they were created and
should never be used as access tokens.

## Benchmarks

Single thread, 50,000 iterations per generator (Node.js 26, Apple Silicon):

| Generator | Ops/sec | |
|-----------|--------:|---|
| short-id  | 15.8M | `████████████████████` |
| uuid-v4   | 13.6M | `█████████████████   ` |
| objectid  | 12.3M | `████████████████    ` |
| nanoid    |  7.6M | `██████████          ` |
| snowflake |  4.1M | `█████               ` |
| ulid      |  3.3M | `████                ` |
| cuid      |  2.2M | `███                 ` |
| ksuid     |  0.9M | `█                   ` |

### Why it's fast

- **Pooled CSPRNG** – random bytes are pulled from the OS in 16 KB batches and served from memory, instead of one native call + allocation per ID.
- **Lookup-table hex encoding** – a precomputed 256-entry table replaces per-byte `toString(16).padStart()` and array joins.
- **Native `crypto.randomUUID()`** for UUID v4 when available.

Run it yourself:

```bash
npm run benchmark
```

## License

MIT
