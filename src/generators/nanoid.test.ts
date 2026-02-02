import { describe, it, expect } from 'vitest';
import { generate, validate, nonSecure, custom, collisionProbability, recommendedLength } from './nanoid';

describe('nanoid', () => {
  describe('generate', () => {
    it('should generate 21 character ID by default', () => {
      const id = generate();
      expect(id.length).toBe(21);
    });

    it('should generate custom length', () => {
      const id = generate(10);
      expect(id.length).toBe(10);
    });

    it('should use URL-safe alphabet by default', () => {
      const id = generate();
      expect(/^[A-Za-z0-9_-]+$/.test(id)).toBe(true);
    });

    it('should generate unique values', () => {
      const ids = new Set();
      for (let i = 0; i < 1000; i++) {
        ids.add(generate());
      }
      expect(ids.size).toBe(1000);
    });

    it('should use custom alphabet', () => {
      const id = generate(10, 'abc');
      expect(/^[abc]+$/.test(id)).toBe(true);
    });
  });

  describe('validate', () => {
    it('should validate correct nanoid', () => {
      expect(validate(generate())).toBe(true);
    });

    it('should reject invalid characters', () => {
      expect(validate('abc!def')).toBe(false);
    });

    it('should validate with custom alphabet', () => {
      expect(validate('abc', 'abc')).toBe(true);
      expect(validate('xyz', 'abc')).toBe(false);
    });
  });

  describe('nonSecure', () => {
    it('should generate ID', () => {
      const id = nonSecure();
      expect(id.length).toBe(21);
    });
  });

  describe('custom', () => {
    it('should generate with options', () => {
      const id = custom({ size: 10, alphabet: 'abc' });
      expect(id.length).toBe(10);
    });
  });

  describe('collisionProbability', () => {
    it('should calculate probability', () => {
      const prob = collisionProbability(21, 64, 1000000);
      expect(prob).toBeGreaterThanOrEqual(0);
      expect(prob).toBeLessThan(1);
    });
  });

  describe('recommendedLength', () => {
    it('should recommend length', () => {
      const length = recommendedLength(64, 1000000);
      expect(length).toBeGreaterThan(0);
    });
  });
});
