/**
 * Zero-Config Plugin
 * Configuration-based instance ID generation
 */

import { randomInt } from '../utils/random';

/**
 * Config interface (simplified)
 */
export interface Config {
  instanceId?: string;
  nodeId?: number;
  datacenterId?: number;
  workerId?: number;
  [key: string]: unknown;
}

/**
 * Generate instance ID from config
 * @param config - Configuration object
 * @returns Instance ID string
 */
export function generateInstanceId(config: Config): string {
  // If instanceId is already set, return it
  if (config.instanceId) {
    return config.instanceId;
  }

  // Generate from node/datacenter/worker IDs
  const nodeId = config.nodeId ?? config.workerId ?? randomInt(1024);
  const dcId = config.datacenterId ?? 0;
  
  // Create instance ID: hex-encoded combination
  const instanceNum = (dcId << 10) | nodeId;
  return instanceNum.toString(16).padStart(4, '0');
}

/**
 * Get snowflake-compatible worker config from instance config
 * @param config - Configuration object
 * @returns Snowflake worker options
 */
export function getSnowflakeConfig(config: Config): {
  workerId: number;
  datacenterId: number;
} {
  return {
    workerId: config.workerId ?? config.nodeId ?? 0,
    datacenterId: config.datacenterId ?? 0,
  };
}

/**
 * Get sonyflake-compatible machine ID from config
 * @param config - Configuration object
 * @returns Machine ID
 */
export function getSonyflakeMachineId(config: Config): number {
  return config.nodeId ?? config.workerId ?? randomInt(65535);
}
