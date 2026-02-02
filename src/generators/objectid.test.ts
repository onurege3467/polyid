import { describe, it, expect } from 'vitest';
import { generate, generateBytes, decode, validate, isValid, getTimestamp, getDate, compare } from './objectid';

describe('objectid', () => {
  describe('generate', () => {
    it('should generate 24 character hex string', () => {
      const id = generate();
      expect(id.length).toBe(24);
      expect(/^[0-9a-f]+$/i.test(id)).toBe(true);
    });

    it('should generate unique IDs', () => {
      const ids = new Set();
      for (let i = 0; i < 1000; i++) {
        ids.add(generate());
      }
      expect(ids.size).toBe(1000);
    });
  });

  describe('generateBytes', () => {
    it('should generate 12 bytes', () => {
      const bytes = generateBytes();
      expect(bytes.length).toBe(12);
    });
  });

  describe('decode', () => {
    it('should decode ObjectId correctly', () => {
      const id = generate();
      const decoded = decode(id);
      
      expect(decoded.timestamp).toBeGreaterThan(0);
      expect(decoded.machineId).toHaveLength(6);
      expect(decoded.processId).toBeGreaterThanOrEqual(0);
      expect(decoded.counter).toBeGreaterThanOrEqual(0);
    });

    it('should throw on invalid ObjectId', () => {
      expect(() => decode('invalid')).toThrow();
    });
  });

  describe('validate', () => {
    it('should validate correct ObjectId', () => {
      expect(validate(generate())).toBe(true);
    });

    it('should reject wrong length', () => {
      expect(validate('abc')).toBe(false);
    });

    it('should reject non-hex characters', () => {
      expect(validate('zzzzzzzzzzzzzzzzzzzzzzzz')).toBe(false);
    });
  });

  describe('isValid', () => {
    it('should be alias for validate', () => {
      expect(isValid(generate())).toBe(true);
      expect(isValid('invalid')).toBe(false);
    });
  });

  describe('getTimestamp', () => {
    it('should extract timestamp', () => {
      const id = generate();
      const ts = getTimestamp(id);
      expect(ts).toBeGreaterThan(0);
      expect(ts).toBeLessThanOrEqual(Date.now());
    });
  });

  describe('getDate', () => {
    it('should return Date object', () => {
      const id = generate();
      const date = getDate(id);
      expect(date).toBeInstanceOf(Date);
    });
  });

  describe('compare', () => {
    it('should compare ObjectIds', () => {
      const a = generate();
      const b = generate();
      const result = compare(a, b);
      expect([ -1, 0, 1 ]).toContain(result);
    });
  });
});
