/**
 * Firebase PushID Generator
 * Firebase Realtime Database style IDs
 * Format: 20 characters, sortable, timestamp + random
 */

import { randomBytes } from '../utils/random';
import { now } from '../utils/time';

// PushID uses a custom base64-like alphabet (URL-safe)
const PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';

// Timestamp of last push, used to prevent local collisions if you push twice in one ms
let lastPushTime = 0;

// We generate 72 bits of randomness which get turned into 12 characters and appended to the
// timestamp to prevent collisions with other clients. We store the last characters we
// generated because in the event of a collision, we'll use those same characters except
// "increment" them by 1
const lastRandChars: number[] = new Array(12).fill(0);

/**
 * Generate a Firebase PushID
 * @returns PushID string (20 characters)
 */
export function generate(): string {
  let now = Date.now();
  const duplicateTime = (now === lastPushTime);
  lastPushTime = now;

  const timeStampChars = new Array(8);
  for (let i = 7; i >= 0; i--) {
    timeStampChars[i] = PUSH_CHARS.charAt(now % 64);
    now = Math.floor(now / 64);
  }

  let id = timeStampChars.join('');

  if (!duplicateTime) {
    // Generate new random characters
    const randBytes = randomBytes(12);
    for (let i = 0; i < 12; i++) {
      lastRandChars[i] = randBytes[i] % 64;
    }
  } else {
    // If the timestamp hasn't changed since last push, use the same random number, except incremented by 1
    let i = 11;
    while (i >= 0 && lastRandChars[i] === 63) {
      lastRandChars[i] = 0;
      i--;
    }
    if (i < 0) {
      i = 11;
      // All characters were 63, reset with new random
      const randBytes = randomBytes(12);
      for (let j = 0; j < 12; j++) {
        lastRandChars[j] = randBytes[j] % 64;
      }
    } else {
      lastRandChars[i]++;
    }
  }

  for (let i = 0; i < 12; i++) {
    id += PUSH_CHARS.charAt(lastRandChars[i]);
  }

  return id;
}

/**
 * Decode PushID to components
 * @param pushId - PushID string
 * @returns Decoded components
 */
export function decode(pushId: string): { timestamp: number; random: string } {
  if (pushId.length !== 20) {
    throw new Error('Invalid PushID length');
  }

  const timePart = pushId.slice(0, 8);
  const randomPart = pushId.slice(8);

  // Decode timestamp
  let timestamp = 0;
  for (let i = 0; i < 8; i++) {
    const char = timePart[i];
    const index = PUSH_CHARS.indexOf(char);
    if (index === -1) {
      throw new Error(`Invalid character in PushID: ${char}`);
    }
    timestamp = timestamp * 64 + index;
  }

  return {
    timestamp,
    random: randomPart,
  };
}

/**
 * Get timestamp from PushID
 * @param pushId - PushID string
 * @returns Unix timestamp in milliseconds
 */
export function getTimestamp(pushId: string): number {
  return decode(pushId).timestamp;
}

/**
 * Get date from PushID
 * @param pushId - PushID string
 * @returns Date object
 */
export function getDate(pushId: string): Date {
  return new Date(getTimestamp(pushId));
}

/**
 * Validate PushID format
 * @param pushId - PushID string to validate
 * @returns True if valid
 */
export function validate(pushId: string): boolean {
  if (pushId.length !== 20) return false;
  
  for (let i = 0; i < pushId.length; i++) {
    if (PUSH_CHARS.indexOf(pushId[i]) === -1) {
      return false;
    }
  }
  
  return true;
}

/**
 * Compare two PushIDs for sorting
 * @param a - First PushID
 * @param b - Second PushID
 * @returns -1 if a < b, 0 if equal, 1 if a > b
 */
export function compare(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/**
 * Reset internal state (for testing)
 */
export function reset(): void {
  lastPushTime = 0;
  for (let i = 0; i < 12; i++) {
    lastRandChars[i] = 0;
  }
}
