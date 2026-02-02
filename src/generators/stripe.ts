/**
 * Stripe ID Generator
 * Stripe-style prefixed IDs (cus_123, prod_456, etc.)
 */

import { randomBytes } from '../utils/random';

// Common Stripe prefixes
export const STRIPE_PREFIXES = {
  // Customers
  CUSTOMER: 'cus',
  // Products
  PRODUCT: 'prod',
  // Prices
  PRICE: 'price',
  // Subscriptions
  SUBSCRIPTION: 'sub',
  // Invoices
  INVOICE: 'in',
  // Invoice items
  INVOICE_ITEM: 'ii',
  // Charges
  CHARGE: 'ch',
  // Refunds
  REFUND: 're',
  // Transfers
  TRANSFER: 'tr',
  // Payouts
  PAYOUT: 'po',
  // Payment intents
  PAYMENT_INTENT: 'pi',
  // Setup intents
  SETUP_INTENT: 'seti',
  // Payment methods
  PAYMENT_METHOD: 'pm',
  // Accounts
  ACCOUNT: 'acct',
  // Files
  FILE: 'file',
  // Coupons
  COUPON: 'coupon',
  // Tax rates
  TAX_RATE: 'txr',
  // Webhook endpoints
  WEBHOOK_ENDPOINT: 'we',
  // Events
  EVENT: 'evt',
  // Tokens
  TOKEN: 'tok',
} as const;

// Default alphabet for ID part (alphanumeric, case-sensitive)
const DEFAULT_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Generate random string
 * @param length - Length of string
 * @param alphabet - Alphabet to use
 * @returns Random string
 */
function randomString(length: number, alphabet: string): string {
  const bytes = randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += alphabet[bytes[i] % alphabet.length];
  }
  return result;
}

/**
 * Generate a Stripe-style ID
 * @param prefix - Prefix for the ID (e.g., 'cus', 'prod')
 * @param length - Length of random part (default: 24)
 * @returns Stripe ID string
 */
export function generate(prefix: string, length = 24): string {
  if (!prefix || prefix.length < 1) {
    throw new Error('Prefix is required');
  }
  
  if (!/^[a-z_]+$/.test(prefix)) {
    throw new Error('Prefix must be lowercase letters and underscores only');
  }
  
  const random = randomString(length, DEFAULT_ALPHABET);
  return `${prefix}_${random}`;
}

/**
 * Generate ID with specific prefix type
 * @param type - Prefix type from STRIPE_PREFIXES
 * @param length - Length of random part
 * @returns Stripe ID string
 */
export function generateTyped(
  type: keyof typeof STRIPE_PREFIXES,
  length = 24
): string {
  const prefix = STRIPE_PREFIXES[type];
  return generate(prefix, length);
}

/**
 * Generate customer ID
 * @returns Customer ID (cus_xxx)
 */
export function customer(): string {
  return generate(STRIPE_PREFIXES.CUSTOMER);
}

/**
 * Generate product ID
 * @returns Product ID (prod_xxx)
 */
export function product(): string {
  return generate(STRIPE_PREFIXES.PRODUCT);
}

/**
 * Generate price ID
 * @returns Price ID (price_xxx)
 */
export function price(): string {
  return generate(STRIPE_PREFIXES.PRICE);
}

/**
 * Generate subscription ID
 * @returns Subscription ID (sub_xxx)
 */
export function subscription(): string {
  return generate(STRIPE_PREFIXES.SUBSCRIPTION);
}

/**
 * Generate payment intent ID
 * @returns Payment intent ID (pi_xxx)
 */
export function paymentIntent(): string {
  return generate(STRIPE_PREFIXES.PAYMENT_INTENT);
}

/**
 * Generate account ID
 * @returns Account ID (acct_xxx)
 */
export function account(): string {
  return generate(STRIPE_PREFIXES.ACCOUNT);
}

/**
 * Validate Stripe ID format
 * @param id - ID to validate
 * @param prefix - Optional prefix to validate
 * @returns True if valid
 */
export function validate(id: string, prefix?: string): boolean {
  // Basic format: prefix_alphanumeric
  const pattern = prefix 
    ? new RegExp(`^${prefix}_[a-zA-Z0-9]+$`)
    : /^[a-z_]+_[a-zA-Z0-9]+$/;
  
  return pattern.test(id);
}

/**
 * Extract prefix from Stripe ID
 * @param id - Stripe ID
 * @returns Prefix or null
 */
export function getPrefix(id: string): string | null {
  const match = id.match(/^([a-z_]+)_[a-zA-Z0-9]+$/);
  return match ? match[1] : null;
}

/**
 * Extract random part from Stripe ID
 * @param id - Stripe ID
 * @returns Random part or null
 */
export function getRandomPart(id: string): string | null {
  const match = id.match(/^[a-z_]+_([a-zA-Z0-9]+)$/);
  return match ? match[1] : null;
}

/**
 * Check if ID has specific prefix
 * @param id - Stripe ID
 * @param prefix - Prefix to check
 * @returns True if matches
 */
export function hasPrefix(id: string, prefix: string): boolean {
  return id.startsWith(`${prefix}_`);
}
