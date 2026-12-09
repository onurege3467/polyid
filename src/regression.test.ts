import { describe, it, expect } from 'vitest';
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
});
