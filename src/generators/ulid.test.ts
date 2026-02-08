import { describe, it, expect } from 'vitest';
import { generate, generateMonotonic, decode, validate, getTimestamp, compare, resetMonotonic } from './ulid';

describe('ulid', () => {
  describe('generate', () => {
    it('should generate 26 character ULID', () => {
      const id = generate();
      expect(id.length).toBe(26);
    });

    it('should use only valid characters', () => {
      const id = generate();
      expect(/^[0-9A-Z]+$/i.test(id)).toBe(true);
    });

    it('should generate unique values', () => {
      const ids = new Set();
      for (let i = 0; i < 1000; i++) {
        ids.add(generate());
      }
      expect(ids.size).toBe(1000);
    });

    it('should be sortable', () => {
      const a = generate(1000);
      const b = generate(2000);
      expect(compare(a, b)).toBeLessThan(0);
    });
  });

  describe('generateMonotonic', () => {
    beforeEach(() => {
      resetMonotonic();
    });

    it('should generate valid ULID', () => {
      const id = generateMonotonic();
      expect(validate(id)).toBe(true);
    });

    it('should maintain sort order in same millisecond', () => {
      const ts = Date.now();
      const a = generateMonotonic(ts);
      const b = generateMonotonic(ts);
      expect(compare(a, b)).toBeLessThan(0);
    });
  });

  describe('decode', () => {
    it('should decode ULID correctly', () => {
      const ts = Date.now();
      const id = generate(ts);
      const decoded = decode(id);
      
      expect(decoded.timestamp).toBeCloseTo(ts, -2); // Allow 100ms difference
      expect(decoded.random).toHaveLength(16);
    });

    it('should throw on invalid ULID', () => {
      expect(() => decode('invalid')).toThrow();
    });
  });

  describe('validate', () => {
    it('should validate correct ULID', () => {
      expect(validate(generate())).toBe(true);
    });

    it('should reject wrong length', () => {
      expect(validate('abc')).toBe(false);
    });

    it('should reject invalid characters', () => {
      expect(validate('!@#$%^&*()!@#$%^&*()!@#$%')).toBe(false);
    });
  });

  describe('getTimestamp', () => {
    it('should extract timestamp', () => {
      const ts = Date.now();
      const id = generate(ts);
      expect(getTimestamp(id)).toBeCloseTo(ts, -2);
    });
  });

  describe('compare', () => {
    it('should compare ULIDs', () => {
      const a = generate(1000);
      const b = generate(2000);
      expect(compare(a, b)).toBeLessThan(0);
      expect(compare(b, a)).toBeGreaterThan(0);
      expect(compare(a, a)).toBe(0);
    });
  });
});
