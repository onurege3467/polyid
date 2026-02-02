/**
 * MongoDB ObjectId Generator
 * 12-byte identifier: 4 bytes timestamp + 3 bytes machine + 2 bytes process + 3 bytes counter
 */

import { randomBytes } from '../utils/random';
import { hex, hexDecode } from '../utils/base';
import { nowSeconds } from '../utils/time';

// Module-level state
let machineId: Uint8Array | null = null;
let processId: number = (typeof process !== 'undefined' && process.pid) || Math.floor(Math.random() * 65535);
let counter = Math.floor(Math.random() * 0xffffff);

/**
 * Get or generate machine ID (3 bytes)
 * @returns 3-byte machine ID
 */
function getMachineId(): Uint8Array {
  if (!machineId) {
    machineId = randomBytes(3);
  }
  return machineId;
}

/**
 * Get next counter value (3 bytes)
 * @returns Counter value
 */
function getCounter(): number {
  counter = (counter + 1) & 0xffffff;
  return counter;
}

/**
 * Generate a MongoDB ObjectId
 * @returns ObjectId string (24 hex characters)
 */
export function generate(): string {
  const timestamp = nowSeconds();
  const mid = getMachineId();
  const pid = processId & 0xffff;
  const cnt = getCounter();

  const bytes = new Uint8Array(12);
  
  // Timestamp (4 bytes, big-endian)
  bytes[0] = (timestamp >>> 24) & 0xff;
  bytes[1] = (timestamp >>> 16) & 0xff;
  bytes[2] = (timestamp >>> 8) & 0xff;
  bytes[3] = timestamp & 0xff;
  
  // Machine ID (3 bytes)
  bytes[4] = mid[0];
  bytes[5] = mid[1];
  bytes[6] = mid[2];
  
  // Process ID (2 bytes)
  bytes[7] = (pid >>> 8) & 0xff;
  bytes[8] = pid & 0xff;
  
  // Counter (3 bytes)
  bytes[9] = (cnt >>> 16) & 0xff;
  bytes[10] = (cnt >>> 8) & 0xff;
  bytes[11] = cnt & 0xff;

  return hex(bytes);
}

/**
 * Generate ObjectId as Uint8Array
 * @returns 12-byte Uint8Array
 */
export function generateBytes(): Uint8Array {
  return hexDecode(generate());
}

/**
 * Decode ObjectId to components
 * @param oid - ObjectId string
 * @returns Decoded components
 */
export function decode(oid: string): {
  timestamp: number;
  machineId: string;
  processId: number;
  counter: number;
} {
  if (!validate(oid)) {
    throw new Error('Invalid ObjectId format');
  }

  const bytes = hexDecode(oid);

  const timestamp = (bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3];
  const machineId = hex(bytes.slice(4, 7));
  const processId = (bytes[7] << 8) | bytes[8];
  const counter = (bytes[9] << 16) | (bytes[10] << 8) | bytes[11];

  return {
    timestamp: timestamp * 1000, // Convert to milliseconds
    machineId,
    processId,
    counter,
  };
}

/**
 * Validate ObjectId format
 * @param oid - ObjectId string to validate
 * @returns True if valid
 */
export function validate(oid: string): boolean {
  return /^[0-9a-f]{24}$/i.test(oid);
}

/**
 * Alias for validate
 * @param oid - ObjectId string to validate
 * @returns True if valid
 */
export function isValid(oid: string): boolean {
  return validate(oid);
}

/**
 * Get timestamp from ObjectId
 * @param oid - ObjectId string
 * @returns Unix timestamp in milliseconds
 */
export function getTimestamp(oid: string): number {
  return decode(oid).timestamp;
}

/**
 * Get creation date from ObjectId
 * @param oid - ObjectId string
 * @returns Date object
 */
export function getDate(oid: string): Date {
  return new Date(getTimestamp(oid));
}

/**
 * Compare two ObjectIds
 * @param a - First ObjectId
 * @param b - Second ObjectId
 * @returns -1 if a < b, 0 if equal, 1 if a > b
 */
export function compare(a: string, b: string): number {
  if (a.length !== 24 || b.length !== 24) {
    throw new Error('Invalid ObjectId format');
  }
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Check if ObjectId is valid before its string representation
 * @param oid - ObjectId string
 * @returns True if ObjectId represents a valid time
 */
export function isValidTime(oid: string): boolean {
  if (!validate(oid)) return false;
  const ts = getTimestamp(oid);
  return ts > 0 && ts <= Date.now();
}

/**
 * Convert string to ObjectId bytes
 * @param oid - ObjectId string
 * @returns Uint8Array
 */
export function toBytes(oid: string): Uint8Array {
  return hexDecode(oid);
}

/**
 * Create ObjectId from bytes
 * @param bytes - 12-byte Uint8Array
 * @returns ObjectId string
 */
export function fromBytes(bytes: Uint8Array): string {
  if (bytes.length !== 12) {
    throw new Error('ObjectId requires exactly 12 bytes');
  }
  return hex(bytes);
}
