/**
 * Twitter Snowflake Generator
 * 64-bit distributed unique ID
 * Format: 41 bits timestamp | 10 bits machine | 12 bits sequence
 */

import { defaultNodeId } from '../utils/random';
import { EPOCHS, nextSlot } from '../utils/time';

// Twitter Snowflake epoch: November 4, 2010
const DEFAULT_EPOCH = EPOCHS.TWITTER;

// Bit lengths
const TIMESTAMP_BITS = 41;
const DATACENTER_BITS = 5;
const WORKER_BITS = 5;
const SEQUENCE_BITS = 12;

// Maximum values
const MAX_DATACENTER_ID = (1 << DATACENTER_BITS) - 1;
const MAX_WORKER_ID = (1 << WORKER_BITS) - 1;
const MAX_SEQUENCE = (1 << SEQUENCE_BITS) - 1;

// Shifts
const WORKER_SHIFT = SEQUENCE_BITS;
const DATACENTER_SHIFT = SEQUENCE_BITS + WORKER_BITS;
const TIMESTAMP_SHIFT = SEQUENCE_BITS + WORKER_BITS + DATACENTER_BITS;

/**
 * Snowflake generator options
 */
export interface SnowflakeOptions {
  /** Custom epoch in milliseconds (default: Twitter epoch) */
  epoch?: number;
  /** Datacenter ID (0-31) */
  datacenterId?: number;
  /** Worker ID (0-31) */
  workerId?: number;
}

/**
 * Decoded Snowflake components
 */
export interface DecodedSnowflake {
  /** Timestamp in milliseconds since epoch */
  timestamp: number;
  /** Datacenter ID */
  datacenterId: number;
  /** Worker ID */
  workerId: number;
  /** Sequence number */
  sequence: number;
}

/**
 * Twitter Snowflake ID Generator
 */
export class Snowflake {
  private epoch: number;
  private datacenterId: number;
  private workerId: number;
  private sequence = 0;
  private lastTimestamp = -1;

  constructor(options: SnowflakeOptions = {}) {
    this.epoch = options.epoch ?? DEFAULT_EPOCH;
    this.datacenterId = options.datacenterId ?? 0;
    this.workerId = options.workerId ?? 0;

    if (this.datacenterId < 0 || this.datacenterId > MAX_DATACENTER_ID) {
      throw new Error(`Datacenter ID must be between 0 and ${MAX_DATACENTER_ID}`);
    }
    if (this.workerId < 0 || this.workerId > MAX_WORKER_ID) {
      throw new Error(`Worker ID must be between 0 and ${MAX_WORKER_ID}`);
    }
  }

  /**
   * Get current timestamp relative to epoch
   * @returns Timestamp in milliseconds
   */
  private currentTimestamp(): number {
    return Date.now() - this.epoch;
  }

  /**
   * Generate a Snowflake ID
   * @returns Snowflake ID as string
   */
  generate(): string {
    const [timestamp, seq] = nextSlot(() => this.currentTimestamp(), this.lastTimestamp, this.sequence, MAX_SEQUENCE);
    this.sequence = seq;
    this.lastTimestamp = timestamp;

    // Compose 64-bit ID
    const id =
      (BigInt(timestamp) << BigInt(TIMESTAMP_SHIFT)) |
      (BigInt(this.datacenterId) << BigInt(DATACENTER_SHIFT)) |
      (BigInt(this.workerId) << BigInt(WORKER_SHIFT)) |
      BigInt(this.sequence);

    return id.toString();
  }

  /**
   * Decode a Snowflake ID
   * @param id - Snowflake ID string
   * @returns Decoded components
   */
  decode(id: string): DecodedSnowflake {
    const bigId = BigInt(id);

    const timestamp = Number((bigId >> BigInt(TIMESTAMP_SHIFT)) & ((BigInt(1) << BigInt(TIMESTAMP_BITS)) - BigInt(1)));
    const datacenterId = Number((bigId >> BigInt(DATACENTER_SHIFT)) & BigInt(MAX_DATACENTER_ID));
    const workerId = Number((bigId >> BigInt(WORKER_SHIFT)) & BigInt(MAX_WORKER_ID));
    const sequence = Number(bigId & BigInt(MAX_SEQUENCE));

    return {
      timestamp: timestamp + this.epoch,
      datacenterId,
      workerId,
      sequence,
    };
  }

  /**
   * Validate Snowflake ID format
   * @param id - ID to validate
   * @returns True if valid
   */
  validate(id: string): boolean {
    if (!/^\d+$/.test(id)) return false;
    const bigId = BigInt(id);
    // Must fit in 63 bits (signed 64-bit)
    return bigId >= BigInt(0) && bigId < (BigInt(1) << BigInt(63));
  }
}

// Default instance for simple usage
let defaultSnowflake: Snowflake | null = null;

/**
 * Generate a Snowflake ID using default instance
 * @returns Snowflake ID string
 */
function getDefault(): Snowflake {
  if (!defaultSnowflake) {
    // 10-bit node: high 5 bits = datacenter, low 5 bits = worker
    const node = defaultNodeId(MAX_DATACENTER_ID * (MAX_WORKER_ID + 1) + MAX_WORKER_ID);
    defaultSnowflake = new Snowflake({ datacenterId: node >> WORKER_BITS, workerId: node & MAX_WORKER_ID });
  }
  return defaultSnowflake;
}

export function generate(): string {
  getDefault();
  return defaultSnowflake!.generate();
}

/**
 * Decode a Snowflake ID using default instance
 * @param id - Snowflake ID string
 * @returns Decoded components
 */
export function decode(id: string): DecodedSnowflake {
  return getDefault().decode(id);
}

/**
 * Validate Snowflake ID format
 * @param id - ID to validate
 * @returns True if valid
 */
export function validate(id: string): boolean {
  if (!/^\d+$/.test(id)) return false;
  const bigId = BigInt(id);
  return bigId >= BigInt(0) && bigId < (BigInt(1) << BigInt(63));
}

// Export class and interfaces
export { Snowflake as SnowflakeGenerator };
