/**
 * Zero-Helper Plugin
 * Integration with Zero-Helper for database ID generation
 */

/**
 * Zero-Helper interface (simplified)
 */
export interface ZeroHelper {
  table: (name: string) => TableHelper;
}

/**
 * Table helper interface
 */
export interface TableHelper {
  column: (name: string) => ColumnHelper;
}

/**
 * Column helper interface
 */
export interface ColumnHelper {
  default: (value: string | (() => string)) => ColumnHelper;
}

/**
 * Use ID generator with Zero-Helper
 * @param zh - Zero-Helper instance
 * @param options - Configuration options
 */
export function useIdGenerator(
  zh: ZeroHelper,
  options: {
    table: string;
    column: string;
    generator: () => string;
  }
): void {
  const { table, column, generator } = options;
  
  zh.table(table).column(column).default(generator);
}

/**
 * Create a Zero-Helper compatible ID generator
 * @param generator - ID generator function
 * @returns Zero-Helper compatible generator
 */
export function createZeroHelperGenerator(
  generator: () => string
): () => string {
  return generator;
}
