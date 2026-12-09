/**
 * Timestamp utilities for ID generation
 */

/**
 * Get current timestamp in milliseconds
 * @returns Unix timestamp in milliseconds
 */
export function now(): number {
  return Date.now();
}

/**
 * Get current timestamp in seconds
 * @returns Unix timestamp in seconds
 */
export function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

/**
 * Convert Unix timestamp (ms) to Date object
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Date object
 */
export function toDate(timestamp: number): Date {
  return new Date(timestamp);
}

/**
 * Convert Date to Unix timestamp (ms)
 * @param date - Date object
 * @returns Unix timestamp in milliseconds
 */
export function fromDate(date: Date): number {
  return date.getTime();
}

/**
 * Format timestamp as ISO 8601 string
 * @param timestamp - Unix timestamp in milliseconds (defaults to now)
 * @returns ISO 8601 formatted string
 */
export function toISO(timestamp?: number): string {
  return new Date(timestamp ?? Date.now()).toISOString();
}

/**
 * Parse ISO 8601 string to timestamp
 * @param iso - ISO 8601 string
 * @returns Unix timestamp in milliseconds
 */
export function fromISO(iso: string): number {
  return new Date(iso).getTime();
}

/**
 * Common epoch constants (in milliseconds)
 */
export const EPOCHS = {
  /** Unix epoch: January 1, 1970 */
  UNIX: 0,
  /** Twitter Snowflake epoch: November 4, 2010 */
  TWITTER: 1288834974657,
  /** Discord epoch: January 1, 2015 */
  DISCORD: 1420070400000,
  /** Instagram epoch: January 1, 2011 */
  INSTAGRAM: 1293840000000,
  /** Sonyflake epoch: January 1, 2014 */
  SONYFLAKE: 1388534400000,
} as const;

/**
 * Get timestamp relative to a custom epoch
 * @param epoch - Custom epoch in milliseconds
 * @returns Timestamp since epoch in milliseconds
 */
export function sinceEpoch(epoch: number): number {
  return Date.now() - epoch;
}

/**
 * Convert timestamp to bytes (big-endian)
 * @param timestamp - Timestamp to convert
 * @param bytes - Number of bytes (default: 6)
 * @returns Uint8Array
 */
export function timestampToBytes(timestamp: number, bytes = 6): Uint8Array {
  const result = new Uint8Array(bytes);
  for (let i = bytes - 1; i >= 0; i--) {
    result[i] = timestamp & 0xff;
    timestamp = Math.floor(timestamp / 256);
  }
  return result;
}

/**
 * Convert bytes to timestamp (big-endian)
 * @param bytes - Uint8Array to convert
 * @returns Timestamp
 */
export function bytesToTimestamp(bytes: Uint8Array): number {
  let result = 0;
  for (let i = 0; i < bytes.length; i++) {
    result = result * 256 + bytes[i];
  }
  return result;
}

/**
 * Sleep for specified milliseconds
 * @param ms - Milliseconds to sleep
 * @returns Promise that resolves after ms milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Monotonic counter for same-millisecond generation
 */
export class MonotonicCounter {
  private lastTime = 0;
  private counter = 0;
  private maxCounter: number;

  constructor(bits: number) {
    this.maxCounter = (1 << bits) - 1;
  }

  /**
   * Get next counter value for given timestamp
   * @param timestamp - Current timestamp
   * @returns Counter value
   */
  next(timestamp: number): number {
    if (timestamp > this.lastTime) {
      this.lastTime = timestamp;
      this.counter = 0;
      return 0;
    }
    
    this.counter++;
    if (this.counter > this.maxCounter) {
      // Counter overflow - would need to wait for next millisecond
      this.counter = 0;
    }
    return this.counter;
  }

  /**
   * Reset the counter
   */
  reset(): void {
    this.lastTime = 0;
    this.counter = 0;
  }
}

/**
 * Sequence generator for ordered IDs
 */
export class Sequence {
  private value = 0;
  private prefix: string;

  constructor(prefix = '') {
    this.prefix = prefix;
  }

  /**
   * Get next sequence value
   * @returns Next sequence string
   */
  next(): string {
    this.value++;
    return this.prefix + this.value.toString();
  }

  /**
   * Reset sequence to 0
   */
  reset(): void {
    this.value = 0;
  }

  /**
   * Get current value without incrementing
   * @returns Current sequence string
   */
  current(): string {
    return this.prefix + this.value.toString();
  }
}

// Shared buffer for blocking sleeps without burning CPU (Atomics.wait)
let sleepCell: Int32Array | null = null;

/**
 * Block the current thread for `ms` milliseconds without a busy loop.
 * Falls back to spinning where Atomics.wait is not allowed (e.g. browser main thread).
 */
export function sleepSync(ms: number): void {
  try {
    sleepCell ??= new Int32Array(new SharedArrayBuffer(4));
    Atomics.wait(sleepCell, 0, 0, ms);
  } catch {
    const end = Date.now() + ms;
    while (Date.now() < end) { /* spin */ }
  }
}

/**
 * Pick the time unit and sequence for the next ID of a counter-based generator.
 * - New time unit: sequence restarts at 0.
 * - Same unit, or the clock moved backwards: stay on the last unit and increment the sequence,
 *   so IDs never repeat and never go backwards.
 * - Sequence exhausted: sleep until the next unit (or borrow the next unit if the clock is behind).
 * @returns [timeUnit, sequence]
 */
export function nextSlot(read: () => number, last: number, seq: number, maxSeq: number): [number, number] {
  const t = read();
  if (t > last) return [t, 0];
  seq = (seq + 1) & maxSeq;
  if (seq !== 0) return [last, seq];
  if (t < last) return [last + 1, 0];
  let n = read();
  while (n <= last) {
    sleepSync(1);
    n = read();
  }
  return [n, 0];
}
