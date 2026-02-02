/**
 * Benchmark Suite
 * Performance comparison of ID generators
 */

import { performance } from 'perf_hooks';

// Import generators
import { generate as nanoid } from '../generators/nanoid';
import { generate as cuid } from '../generators/cuid';
import { generate as ulid } from '../generators/ulid';
import { v4 as uuidv4 } from '../generators/uuid';
import { generate as short } from '../generators/short';
import { generate as ksuid } from '../generators/ksuid';
import { Snowflake } from '../generators/snowflake';
import { generate as objectid } from '../generators/objectid';

/**
 * Benchmark result
 */
export interface BenchmarkResult {
  name: string;
  opsPerSecond: number;
  msPerOp: number;
  totalTime: number;
  samples: number;
}

/**
 * Run benchmark for a generator
 * @param name - Benchmark name
 * @param generator - Generator function
 * @param samples - Number of samples
 * @returns Benchmark result
 */
function runBenchmark(
  name: string,
  generator: () => string,
  samples = 100000
): BenchmarkResult {
  // Warmup
  for (let i = 0; i < 1000; i++) {
    generator();
  }

  // Run benchmark
  const start = performance.now();
  
  for (let i = 0; i < samples; i++) {
    generator();
  }
  
  const end = performance.now();
  const totalTime = end - start;
  const msPerOp = totalTime / samples;
  const opsPerSecond = Math.round(1000 / msPerOp);

  return {
    name,
    opsPerSecond,
    msPerOp,
    totalTime,
    samples,
  };
}

/**
 * Run all benchmarks
 * @param samples - Number of samples per generator
 * @returns Array of benchmark results
 */
export function runAllBenchmarks(samples = 100000): BenchmarkResult[] {
  const snowflake = new Snowflake();

  const generators = [
    { name: 'uuid-v4', fn: uuidv4 },
    { name: 'nanoid', fn: nanoid },
    { name: 'cuid', fn: cuid },
    { name: 'ulid', fn: ulid },
    { name: 'ksuid', fn: ksuid },
    { name: 'short-id', fn: () => short(7) },
    { name: 'snowflake', fn: () => snowflake.generate() },
    { name: 'objectid', fn: objectid },
  ];

  const results: BenchmarkResult[] = [];

  for (const { name, fn } of generators) {
    results.push(runBenchmark(name, fn, samples));
  }

  // Sort by ops per second (descending)
  return results.sort((a, b) => b.opsPerSecond - a.opsPerSecond);
}

/**
 * Format benchmark results as table
 * @param results - Benchmark results
 * @returns Formatted string
 */
export function formatResults(results: BenchmarkResult[]): string {
  const lines: string[] = [];
  lines.push('Benchmark Results');
  lines.push('='.repeat(70));
  lines.push(
    `${'Generator'.padEnd(15)} ${'Ops/sec'.padStart(12)} ${'ms/op'.padStart(12)} ${'Total (ms)'.padStart(12)}`
  );
  lines.push('-'.repeat(70));

  for (const result of results) {
    lines.push(
      `${result.name.padEnd(15)} ${result.opsPerSecond.toLocaleString().padStart(12)} ${result.msPerOp.toFixed(4).padStart(12)} ${result.totalTime.toFixed(2).padStart(12)}`
    );
  }

  lines.push('='.repeat(70));
  return lines.join('\n');
}

/**
 * Compare with external packages
 * This is a placeholder for comparison with npm packages
 */
export function compareWithPackages(): void {
  console.log('External package comparison requires npm dependencies:');
  console.log('- uuid');
  console.log('- nanoid');
  console.log('- cuid');
  console.log('- ulid');
  console.log('Install these to run full comparison.');
}

/**
 * Memory usage benchmark
 * @param generator - Generator function
 * @param samples - Number of samples
 * @returns Memory used in MB
 */
export function memoryBenchmark(
  generator: () => string,
  samples = 100000
): number {
  if (typeof process !== 'undefined' && process.memoryUsage) {
    const before = process.memoryUsage();
    
    const ids: string[] = [];
    for (let i = 0; i < samples; i++) {
      ids.push(generator());
    }
    
    const after = process.memoryUsage();
    const used = (after.heapUsed - before.heapUsed) / 1024 / 1024;
    
    // Clear array
    ids.length = 0;
    
    return used;
  }
  
  return 0;
}

// Run benchmarks if executed directly
if (require.main === module) {
  console.log('Running benchmarks...\n');
  const results = runAllBenchmarks(50000);
  console.log(formatResults(results));
}
