/**
 * Sonyflake Generator
 * Sony's distributed unique ID
 * 64-bit: 39 bits time | 8 bits sequence | 16 bits machine ID
 */

import { EPOCHS, sleepSync } from '../utils/time';
import { randomInt } from '../utils/random';

// Sonyflake epoch: January 1, 2014
const SONYFLAKE_EPOCH = EPOCHS.SONYFLAKE;

// Bit lengths
const TIME_BITS = 39;
const SEQUENCE_BITS = 8;
const MACHINE_ID_BITS = 16;

// Maximum values
const MAX_SEQUENCE = (1 << SEQUENCE_BITS) - 1;
const MAX_MACHINE_ID = (1 << MACHINE_ID_BITS) - 1;

// Shifts
const SEQUENCE_SHIFT = MACHINE_ID_BITS;
const TIME_SHIFT = MACHINE_ID_BITS + SEQUENCE_BITS;

// Module-level state
let machineId = randomInt(MAX_MACHINE_ID);
let lastTime = 0;
let sequence = 0;

/**
 * Set machine ID for this process
 * @param id - Machine ID (0-65535)
 */
export function setMachineId(id: number): void {
  if (id < 0 || id > MAX_MACHINE_ID) {
    throw new Error(`Machine ID must be between 0 and ${MAX_MACHINE_ID}`);
  }
  machineId = id;
}

/**
 * Get current machine ID
 * @returns Machine ID
 */
export function getMachineId(): number {
  return machineId;
}

/**
 * Get current time in 10ms units since Sonyflake epoch
 * @returns Time units
 */
function currentTime(): number {
  return Math.floor((Date.now() - SONYFLAKE_EPOCH) / 10);
}

/**
 * Generate a Sonyflake ID
 * @returns Sonyflake ID as string (16 hex characters)
 */
export function generate(): string {
  let time = currentTime();

  if (time < lastTime) {
    throw new Error('Clock moved backwards!');
  }

  if (time === lastTime) {
    sequence = (sequence + 1) & MAX_SEQUENCE;
    if (sequence === 0) {
      // Sequence overflow: wait for the next time unit and use it
      while (time <= lastTime) {
        sleepSync(1);
        time = currentTime();
      }
    }
  } else {
    sequence = 0;
  }

  lastTime = time;

  // Compose 64-bit ID
  const id =
    (BigInt(time) << BigInt(TIME_SHIFT)) |
    (BigInt(sequence) << BigInt(SEQUENCE_SHIFT)) |
    BigInt(machineId);

  // Return as 16-character hex string
  return id.toString(16).padStart(16, '0');
}

/**
 * Decode a Sonyflake ID
 * @param id - Sonyflake ID string (hex)
 * @returns Decoded components
 */
export function decode(id: string): {
  timestamp: number;
  sequence: number;
  machineId: number;
} {
  const clean = id.replace(/^0x/, '');
  const bigId = BigInt('0x' + clean);

  const time = Number((bigId >> BigInt(TIME_SHIFT)) & ((BigInt(1) << BigInt(TIME_BITS)) - BigInt(1)));
  const seq = Number((bigId >> BigInt(SEQUENCE_SHIFT)) & BigInt(MAX_SEQUENCE));
  const mid = Number(bigId & BigInt(MAX_MACHINE_ID));

  return {
    timestamp: time * 10 + SONYFLAKE_EPOCH,
    sequence: seq,
    machineId: mid,
  };
}

/**
 * Validate Sonyflake ID format
 * @param id - ID to validate
 * @returns True if valid
 */
export function validate(id: string): boolean {
  // Should be 16 hex characters
  return /^[0-9a-f]{16}$/i.test(id);
}

/**
 * Get timestamp from Sonyflake ID
 * @param id - Sonyflake ID
 * @returns Unix timestamp in milliseconds
 */
export function getTimestamp(id: string): number {
  return decode(id).timestamp;
}
