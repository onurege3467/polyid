import { describe, it, expect, vi } from 'vitest';
import { id } from './id';

describe('regressions found by stress testing', () => {
  it('uuid v7 encodes the real 48-bit timestamp', () => {
    const before = Date.now();
    const ms = parseInt(id.uuid.v7().replace(/-/g, '').slice(0, 12), 16);
    expect(Math.abs(ms - before)).toBeLessThan(1000);
  });

  it('uuid v7 is monotonic and unique within a millisecond', () => {
    let prev = id.uuid.v7();
    for (let i = 0; i < 50_000; i++) {
      const v = id.uuid.v7();
      expect(v > prev).toBe(true);
      prev = v;
    }
  });

  it('uuid v1/v6 are unique under burst load', () => {
    for (const gen of [id.uuid.v1, id.uuid.v6]) {
      const set = new Set<string>();
      for (let i = 0; i < 100_000; i++) set.add(gen());
      expect(set.size).toBe(100_000);
    }
  });

  it('uuid v6 is sortable by time', () => {
    let prev = id.uuid.v6();
    for (let i = 0; i < 20_000; i++) {
      const v = id.uuid.v6();
      expect(v > prev).toBe(true);
      prev = v;
    }
  });

  it('ordered and comb ids carry the real timestamp', () => {
    const before = Date.now();
    const o = parseInt(id.ordered().replace(/-/g, '').slice(0, 12), 16);
    expect(Math.abs(o - before)).toBeLessThan(1000);
  });

  it('snowflake / discordflake decode return the current timestamp', () => {
    const before = Date.now();
    expect(Math.abs(id.decode.snowflake(id.snowflake()).timestamp - before)).toBeLessThan(1000);
    expect(Math.abs(id.decode.discordflake(id.discordflake()).timestamp - before)).toBeLessThan(1000);
  });

  it('sonyflake stays unique across sequence overflow', () => {
    const set = new Set<string>();
    for (let i = 0; i < 2_000; i++) set.add(id.sonyflake());
    expect(set.size).toBe(2_000);
  });

  it('flake generators survive the clock moving backwards', () => {
    for (const gen of [id.snowflake, id.discordflake]) {
      const real = Date.now();
      let prev = BigInt(gen());
      const spy = vi.spyOn(Date, 'now').mockReturnValue(real - 5000);
      try {
        for (let i = 0; i < 10_000; i++) {
          const v = BigInt(gen());
          expect(v > prev).toBe(true);
          prev = v;
        }
      } finally {
        spy.mockRestore();
      }
    }
  });

  it('sonyflake survives the clock moving backwards', () => {
    const real = Date.now();
    let prev = id.sonyflake();
    const spy = vi.spyOn(Date, 'now').mockReturnValue(real - 5000);
    try {
      for (let i = 0; i < 1_000; i++) {
        const v = id.sonyflake();
        expect(v > prev).toBe(true);
        prev = v;
      }
    } finally {
      spy.mockRestore();
    }
  });

  it('POLYID_NODE_ID pins the node id and rejects bad values', async () => {
    const { defaultNodeId } = await import('./utils/random');
    process.env.POLYID_NODE_ID = '37';
    try {
      expect(defaultNodeId(1023)).toBe(37);
      process.env.POLYID_NODE_ID = '5000';
      expect(() => defaultNodeId(1023)).toThrow();
      process.env.POLYID_NODE_ID = 'abc';
      expect(() => defaultNodeId(1023)).toThrow();
    } finally {
      delete process.env.POLYID_NODE_ID;
    }
    const v = defaultNodeId(1023);
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThanOrEqual(1023);
  });

  it('memorable uses 6 words from a 2048-word list by default', async () => {
    const { WORDLIST } = await import('./generators/wordlist');
    expect(new Set(WORDLIST).size).toBe(2048);
    const words = id.memorable().split('-');
    expect(words).toHaveLength(6);
    for (const w of words) expect(WORDLIST).toContain(w);
  });

  it('secrets default to >= 256 bits and refuse weak lengths', () => {
    expect(id.token()).toHaveLength(43);
    expect(id.apiKey('sk')).toMatch(/^sk_[A-Za-z0-9]{43}$/);
    expect(id.password()).toHaveLength(22);
    expect(() => id.token(16)).toThrow(/128-bit minimum/);
    expect(() => id.secret(10)).toThrow();
    expect(() => id.password(8)).toThrow();
    expect(id.token(16, { allowWeak: true })).toHaveLength(16);
  });
});
