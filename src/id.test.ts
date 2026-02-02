import { describe, it, expect } from 'vitest';
import { id } from './id';

describe('id object', () => {
  it('should export uuid generators', () => {
    expect(typeof id.uuid.v1).toBe('function');
    expect(typeof id.uuid.v4).toBe('function');
    expect(typeof id.uuid.v7).toBe('function');
    expect(typeof id.uuid.validate).toBe('function');
  });

  it('should export nanoid generator', () => {
    expect(typeof id.nanoid).toBe('function');
    const generated = id.nanoid();
    expect(typeof generated).toBe('string');
    expect(generated.length).toBe(21);
  });

  it('should export short generator', () => {
    expect(typeof id.short).toBe('function');
    const generated = id.short();
    expect(typeof generated).toBe('string');
  });

  it('should export ulid generator', () => {
    expect(typeof id.ulid).toBe('function');
    const generated = id.ulid();
    expect(generated.length).toBe(26);
  });

  it('should export ksuid generator', () => {
    expect(typeof id.ksuid).toBe('function');
    const generated = id.ksuid();
    expect(generated.length).toBe(27);
  });

  it('should export snowflake generator', () => {
    expect(typeof id.snowflake).toBe('function');
    const generated = id.snowflake();
    expect(typeof generated).toBe('string');
  });

  it('should export objectid generator', () => {
    expect(typeof id.objectid).toBe('function');
    const generated = id.objectid();
    expect(generated.length).toBe(24);
  });

  it('should export cuid generators', () => {
    expect(typeof id.cuid).toBe('function');
    expect(typeof id.cuid2).toBe('function');
  });

  it('should export stripe generator', () => {
    expect(typeof id.stripe).toBe('function');
    const generated = id.stripe('cus');
    expect(generated.startsWith('cus_')).toBe(true);
  });

  it('should export hash functions', () => {
    expect(typeof id.md5).toBe('function');
    expect(typeof id.sha1).toBe('function');
    expect(typeof id.sha256).toBe('function');
  });

  it('should export token generators', () => {
    expect(typeof id.token).toBe('function');
    expect(typeof id.secret).toBe('function');
    expect(typeof id.password).toBe('function');
  });

  it('should export timestamp generators', () => {
    expect(typeof id.timestamp).toBe('function');
    expect(typeof id.iso).toBe('function');
    expect(typeof id.epoch).toBe('function');
  });

  it('should export custom builder', () => {
    expect(typeof id.custom).toBe('function');
    const generator = id.custom({ prefix: 'test', length: 8 });
    expect(typeof generator).toBe('function');
    const generated = generator();
    expect(generated.startsWith('test_')).toBe(true);
  });

  it('should export utilities', () => {
    expect(typeof id.randomBytes).toBe('function');
    expect(typeof id.now).toBe('function');
    expect(typeof id.hex).toBe('function');
  });

  it('should export validation functions', () => {
    expect(typeof id.validate.uuid).toBe('function');
    expect(typeof id.validate.ulid).toBe('function');
    expect(typeof id.validate.isUUID).toBe('function');
  });

  it('should export decode functions', () => {
    expect(typeof id.decode.ulid).toBe('function');
    expect(typeof id.decode.ksuid).toBe('function');
  });

  it('should generate different IDs with different generators', () => {
    const uuid = id.uuid.v4();
    const nanoid = id.nanoid();
    const ulid = id.ulid();
    
    expect(uuid).not.toBe(nanoid);
    expect(nanoid).not.toBe(ulid);
    expect(uuid).not.toBe(ulid);
  });
});
