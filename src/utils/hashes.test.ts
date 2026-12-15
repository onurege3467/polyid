import { describe, it, expect } from 'vitest';
import { createHash, randomBytes } from 'crypto';
import { md5Bytes, sha1Bytes, sha256Bytes, sha512Bytes } from './hashes';

const hex = (b: Uint8Array) => Buffer.from(b).toString('hex');
const fns = { md5: md5Bytes, sha1: sha1Bytes, sha256: sha256Bytes, sha512: sha512Bytes } as const;

describe('pure-JS hashes match node:crypto', () => {
  for (const [alg, fn] of Object.entries(fns)) {
    it(alg, () => {
      // every length around block boundaries, plus random sizes
      const sizes = [...Array.from({ length: 260 }, (_, i) => i), 1000, 4096, 65537];
      for (const n of sizes) {
        const data = new Uint8Array(randomBytes(n));
        expect(hex(fn(data))).toBe(createHash(alg).update(data).digest('hex'));
      }
    });
  }
});
