import { describe, it, expect } from 'vitest';
import { Snowflake, generate, decode, validate } from './snowflake';

describe('snowflake', () => {
  describe('Snowflake class', () => {
    it('should generate valid ID', () => {
      const sf = new Snowflake();
      const id = sf.generate();
      expect(validate(id)).toBe(true);
    });

    it('should generate unique IDs', () => {
      const sf = new Snowflake();
      const ids = new Set();
      for (let i = 0; i < 1000; i++) {
        ids.add(sf.generate());
      }
      expect(ids.size).toBe(1000);
    });

    it('should decode correctly', () => {
      const sf = new Snowflake({ workerId: 5, datacenterId: 3 });
      const id = sf.generate();
      const decoded = sf.decode(id);
      
      expect(decoded.workerId).toBe(5);
      expect(decoded.datacenterId).toBe(3);
      expect(decoded.timestamp).toBeGreaterThan(0);
    });

    it('should reject invalid worker ID', () => {
      expect(() => new Snowflake({ workerId: 32 })).toThrow();
    });

    it('should reject invalid datacenter ID', () => {
      expect(() => new Snowflake({ datacenterId: 32 })).toThrow();
    });
  });

  describe('generate', () => {
    it('should generate ID with default instance', () => {
      const id = generate();
      expect(validate(id)).toBe(true);
    });
  });

  describe('decode', () => {
    it('should decode ID', () => {
      const id = generate();
      const decoded = decode(id);
      expect(decoded.timestamp).toBeGreaterThan(0);
    });
  });

  describe('validate', () => {
    it('should validate correct ID', () => {
      expect(validate(generate())).toBe(true);
    });

    it('should reject invalid ID', () => {
      expect(validate('abc')).toBe(false);
      expect(validate('')).toBe(false);
    });
  });
});
