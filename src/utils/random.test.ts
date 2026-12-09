import { describe, it, expect } from 'vitest';
import { randomBytes, randomInt, randomIntRange, randomString, fillRandom } from './random';

describe('random', () => {
  describe('randomBytes', () => {
    it('should generate correct number of bytes', () => {
      const bytes = randomBytes(16);
      expect(bytes.length).toBe(16);
    });

    it('should generate different values each time', () => {
      const a = randomBytes(16);
      const b = randomBytes(16);
      expect(a).not.toEqual(b);
    });

    it('should return Uint8Array', () => {
      const bytes = randomBytes(8);
      expect(bytes).toBeInstanceOf(Uint8Array);
    });

    it('should handle zero length', () => {
      const bytes = randomBytes(0);
      expect(bytes.length).toBe(0);
    });

    it('should throw on negative length', () => {
      expect(() => randomBytes(-1)).toThrow();
    });
  });

  describe('randomInt', () => {
    it('should generate integer in range', () => {
      const value = randomInt(100);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(100);
    });

    it('should generate different values', () => {
      const a = randomInt(1000);
      const b = randomInt(1000);
      // Very unlikely to be equal
      expect(a).not.toBe(b);
    });
  });

  describe('randomIntRange', () => {
    it('should generate integer in custom range', () => {
      const value = randomIntRange(10, 20);
      expect(value).toBeGreaterThanOrEqual(10);
      expect(value).toBeLessThan(20);
    });
  });

  describe('randomString', () => {
    it('should generate string of correct length', () => {
      const str = randomString(10, 'abc');
      expect(str.length).toBe(10);
    });

    it('should only use characters from alphabet', () => {
      const alphabet = 'abc';
      const str = randomString(100, alphabet);
      for (const char of str) {
        expect(alphabet).toContain(char);
      }
    });
  });

  describe('fillRandom', () => {
    it('should fill array with random values', () => {
      const arr = new Uint8Array(10);
      fillRandom(arr, 'abc');
      expect(arr.some(v => v !== 0)).toBe(true);
    });
  });
});

describe('random security', () => {
  it('randomInt is never negative and stays in range', () => {
    for (let i = 0; i < 20000; i++) {
      const v = randomInt(7);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(7);
    }
  });

  it('randomString is unbiased for a 62-char alphabet', () => {
    const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const counts = new Map<string, number>();
    const s = randomString(620000, alphabet);
    for (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);
    // expected 10000 each; modulo bias would push the first 8 chars to ~12500
    for (const c of alphabet) expect(Math.abs((counts.get(c) ?? 0) - 10000)).toBeLessThan(600);
  });
});
