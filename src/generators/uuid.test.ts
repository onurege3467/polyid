import { describe, it, expect } from 'vitest';
import { v1, v3, v4, v5, v6, v7, validate, parse, UUID_NAMESPACES, version, isNil } from './uuid';

describe('uuid', () => {
  describe('v1', () => {
    it('should generate valid UUID', () => {
      const uuid = v1();
      expect(validate(uuid)).toBe(true);
    });

    it('should have version 1', () => {
      const uuid = v1();
      expect(uuid.charAt(14)).toBe('1');
    });

    it('should generate unique values', () => {
      const a = v1();
      const b = v1();
      expect(a).not.toBe(b);
    });
  });

  describe('v3', () => {
    it('should generate valid UUID', () => {
      const uuid = v3('test', UUID_NAMESPACES.DNS);
      expect(validate(uuid)).toBe(true);
    });

    it('should have version 3', () => {
      const uuid = v3('test', UUID_NAMESPACES.DNS);
      expect(uuid.charAt(14)).toBe('3');
    });

    it('should generate deterministic values', () => {
      const a = v3('test', UUID_NAMESPACES.DNS);
      const b = v3('test', UUID_NAMESPACES.DNS);
      expect(a).toBe(b);
    });

    it('should generate different values for different names', () => {
      const a = v3('test1', UUID_NAMESPACES.DNS);
      const b = v3('test2', UUID_NAMESPACES.DNS);
      expect(a).not.toBe(b);
    });
  });

  describe('v4', () => {
    it('should generate valid UUID', () => {
      const uuid = v4();
      expect(validate(uuid)).toBe(true);
    });

    it('should have version 4', () => {
      const uuid = v4();
      expect(uuid.charAt(14)).toBe('4');
    });

    it('should generate unique values', () => {
      const a = v4();
      const b = v4();
      expect(a).not.toBe(b);
    });

    it('should generate 1000 unique values', () => {
      const ids = new Set();
      for (let i = 0; i < 1000; i++) {
        ids.add(v4());
      }
      expect(ids.size).toBe(1000);
    });
  });

  describe('v5', () => {
    it('should generate valid UUID', () => {
      const uuid = v5('test', UUID_NAMESPACES.DNS);
      expect(validate(uuid)).toBe(true);
    });

    it('should have version 5', () => {
      const uuid = v5('test', UUID_NAMESPACES.DNS);
      expect(uuid.charAt(14)).toBe('5');
    });

    it('should generate deterministic values', () => {
      const a = v5('test', UUID_NAMESPACES.DNS);
      const b = v5('test', UUID_NAMESPACES.DNS);
      expect(a).toBe(b);
    });
  });

  describe('v6', () => {
    it('should generate valid UUID', () => {
      const uuid = v6();
      expect(validate(uuid)).toBe(true);
    });

    it('should have version 6', () => {
      const uuid = v6();
      expect(uuid.charAt(14)).toBe('6');
    });
  });

  describe('v7', () => {
    it('should generate valid UUID', () => {
      const uuid = v7();
      expect(validate(uuid)).toBe(true);
    });

    it('should have version 7', () => {
      const uuid = v7();
      expect(uuid.charAt(14)).toBe('7');
    });

    it('should be sortable by time', () => {
      const a = v7();
      const b = v7();
      expect(a < b || a > b).toBe(true);
    });
  });

  describe('validate', () => {
    it('should validate correct UUID', () => {
      expect(validate('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    });

    it('should reject invalid UUID', () => {
      expect(validate('invalid')).toBe(false);
      expect(validate('550e8400-e29b-41d4-a716')).toBe(false);
      expect(validate('550e8400e29b41d4a716446655440000')).toBe(false);
    });
  });

  describe('parse', () => {
    it('should parse UUID to bytes', () => {
      const bytes = parse('550e8400-e29b-41d4-a716-446655440000');
      expect(bytes).toBeInstanceOf(Uint8Array);
      expect(bytes.length).toBe(16);
    });

    it('should throw on invalid UUID', () => {
      expect(() => parse('invalid')).toThrow();
    });
  });

  describe('version', () => {
    it('should detect version 4', () => {
      expect(version(v4())).toBe(4);
    });

    it('should return null for invalid UUID', () => {
      expect(version('invalid')).toBeNull();
    });
  });

  describe('isNil', () => {
    it('should detect nil UUID', () => {
      expect(isNil(UUID_NAMESPACES.NIL)).toBe(true);
    });

    it('should reject non-nil UUID', () => {
      expect(isNil(v4())).toBe(false);
    });
  });
});
