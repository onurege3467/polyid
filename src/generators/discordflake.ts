/**
 * Discord Snowflake Generator
 * Discord's variation of Twitter Snowflake
 * 64-bit: 41 bits timestamp | 5 bits worker | 5 bits process | 12 bits increment
 */

import { EPOCHS, sleepSync } from '../utils/time';
import { randomInt } from '../utils/random';

// Discord epoch: January 1, 2015
const DISCORD_EPOCH = EPOCHS.DISCORD;

// Bit lengths
const TIMESTAMP_BITS = 41;
const WORKER_BITS = 5;
const PROCESS_BITS = 5;
const INCREMENT_BITS = 12;

// Maximum values
const MAX_WORKER_ID = (1 << WORKER_BITS) - 1;
const MAX_PROCESS_ID = (1 << PROCESS_BITS) - 1;
const MAX_INCREMENT = (1 << INCREMENT_BITS) - 1;

// Shifts
const PROCESS_SHIFT = INCREMENT_BITS;
const WORKER_SHIFT = INCREMENT_BITS + PROCESS_BITS;
const TIMESTAMP_SHIFT = INCREMENT_BITS + PROCESS_BITS + WORKER_BITS;

// Module-level state
let workerId = randomInt(MAX_WORKER_ID + 1);
let processId = randomInt(MAX_PROCESS_ID + 1);
let increment = 0;
let lastTimestamp = -1;

/**
 * Set worker ID
 * @param id - Worker ID (0-31)
 */
export function setWorkerId(id: number): void {
  if (id < 0 || id > MAX_WORKER_ID) {
    throw new Error(`Worker ID must be between 0 and ${MAX_WORKER_ID}`);
  }
  workerId = id;
}

/**
 * Set process ID
 * @param id - Process ID (0-31)
 */
export function setProcessId(id: number): void {
  if (id < 0 || id > MAX_PROCESS_ID) {
    throw new Error(`Process ID must be between 0 and ${MAX_PROCESS_ID}`);
  }
  processId = id;
}

/**
 * Get current timestamp relative to Discord epoch
 * @returns Timestamp in milliseconds
 */
function currentTimestamp(): number {
  return Date.now() - DISCORD_EPOCH;
}

/**
 * Generate a Discord Snowflake ID
 * @returns Snowflake ID as string
 */
export function generate(): string {
  let timestamp = currentTimestamp();

  if (timestamp < lastTimestamp) {
    throw new Error('Clock moved backwards!');
  }

  if (timestamp === lastTimestamp) {
    increment = (increment + 1) & MAX_INCREMENT;
    if (increment === 0) {
      // Increment overflow, wait for next millisecond
      while (timestamp <= lastTimestamp) {
        sleepSync(1);
        timestamp = currentTimestamp();
      }
    }
  } else {
    increment = 0;
  }

  lastTimestamp = timestamp;

  // Compose 64-bit ID
  const id =
    (BigInt(timestamp) << BigInt(TIMESTAMP_SHIFT)) |
    (BigInt(workerId) << BigInt(WORKER_SHIFT)) |
    (BigInt(processId) << BigInt(PROCESS_SHIFT)) |
    BigInt(increment);

  return id.toString();
}

/**
 * Decode a Discord Snowflake ID
 * @param id - Snowflake ID string
 * @returns Decoded components
 */
export function decode(id: string): {
  timestamp: number;
  workerId: number;
  processId: number;
  increment: number;
} {
  const bigId = BigInt(id);

  const timestamp = Number((bigId >> BigInt(TIMESTAMP_SHIFT)) & ((BigInt(1) << BigInt(TIMESTAMP_BITS)) - BigInt(1)));
  const wid = Number((bigId >> BigInt(WORKER_SHIFT)) & BigInt(MAX_WORKER_ID));
  const pid = Number((bigId >> BigInt(PROCESS_SHIFT)) & BigInt(MAX_PROCESS_ID));
  const inc = Number(bigId & BigInt(MAX_INCREMENT));

  return {
    timestamp: timestamp + DISCORD_EPOCH,
    workerId: wid,
    processId: pid,
    increment: inc,
  };
}

/**
 * Get timestamp from Discord Snowflake
 * @param id - Snowflake ID
 * @returns Unix timestamp in milliseconds
 */
export function getTimestamp(id: string): number {
  return decode(id).timestamp;
}

/**
 * Convert Discord Snowflake to Date
 * @param id - Snowflake ID
 * @returns Date object
 */
export function toDate(id: string): Date {
  return new Date(getTimestamp(id));
}

/**
 * Validate Discord Snowflake format
 * @param id - ID to validate
 * @returns True if valid
 */
export function validate(id: string): boolean {
  if (!/^\d{17,20}$/.test(id)) return false;
  const bigId = BigInt(id);
  // Check it's a valid 64-bit positive integer
  return bigId >= BigInt(0) && bigId < (BigInt(1) << BigInt(63));
}
