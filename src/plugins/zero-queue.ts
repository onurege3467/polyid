/**
 * Zero-Queue Plugin
 * Integration with Zero-Queue for job ID generation
 */

/**
 * Queue interface (simplified)
 */
export interface Queue {
  setIdGenerator?: (generator: () => string) => void;
  idGenerator?: () => string;
}

/**
 * Use ID generator with Zero-Queue
 * @param queue - Queue instance
 * @param generator - ID generator function
 */
export function useQueueIdGenerator(
  queue: Queue,
  generator: () => string
): void {
  if (queue.setIdGenerator) {
    queue.setIdGenerator(generator);
  } else {
    queue.idGenerator = generator;
  }
}

/**
 * Create queue-compatible ID generator
 * @param prefix - Optional prefix for queue IDs
 * @param generator - Base generator function
 * @returns Prefixed generator function
 */
export function createQueueIdGenerator(
  prefix: string,
  generator: () => string
): () => string {
  return () => `${prefix}_${generator()}`;
}
