/**
 * Worker-thread + Atomics demonstration.
 *
 *   npm run demo:concurrency
 *
 * Two runs over the same SharedArrayBuffer workload:
 *   1. plain read-modify-write   → lost updates, final count < total
 *   2. Atomics.add               → every increment lands, final count == total
 *
 * The non-atomic result changes from run to run. That instability is the
 * lesson; the atomic result is the invariant.
 */
import { Worker } from 'node:worker_threads';

interface RunOptions {
  atomic: boolean;
  workers: number;
  iterations: number;
}

interface RunResult extends RunOptions {
  final: number;
  expected: number;
  elapsedMs: number;
}

const WORKER_SOURCE = `
const { parentPort, workerData } = require('node:worker_threads');
const { buffer, controlBuffer, atomic, iterations } = workerData;
const counter = new Int32Array(buffer);
const control = new Int32Array(controlBuffer);

// Wait for the main thread to release every worker at once, so the race is real.
Atomics.wait(control, 0, 0);

if (atomic) {
  for (let index = 0; index < iterations; index++) Atomics.add(counter, 0, 1);
} else {
  for (let index = 0; index < iterations; index++) counter[0] = counter[0] + 1;
}

parentPort.postMessage('done');
parentPort.close();
`;

function run(options: RunOptions): Promise<RunResult> {
  const { atomic, workers, iterations } = options;

  return new Promise((resolve, reject) => {
    const buffer = new SharedArrayBuffer(4);
    const controlBuffer = new SharedArrayBuffer(4);
    const counter = new Int32Array(buffer);
    const control = new Int32Array(controlBuffer);
    const startedAt = performance.now();
    let exited = 0;

    for (let index = 0; index < workers; index++) {
      const worker = new Worker(WORKER_SOURCE, {
        eval: true,
        workerData: { buffer, controlBuffer, atomic, iterations },
      });

      worker.on('error', reject);
      worker.on('exit', () => {
        exited++;
        if (exited !== workers) return;
        resolve({
          ...options,
          final: Atomics.load(counter, 0),
          expected: workers * iterations,
          elapsedMs: Math.round(performance.now() - startedAt),
        });
      });
    }

    // Release the barrier.
    Atomics.store(control, 0, 1);
    Atomics.notify(control, 0, workers);
  });
}

function report(result: RunResult): void {
  const lost = result.expected - result.final;
  const percent = result.expected === 0 ? 0 : (lost / result.expected) * 100;
  const label = result.atomic ? 'Atomics.add' : 'plain counter[0]++';
  console.log(
    `${label.padEnd(18)} final ${String(result.final).padStart(9)} / ${result.expected}  ` +
      `lost ${String(lost).padStart(9)} (${percent.toFixed(2)}%)  ${result.elapsedMs}ms`,
  );
}

async function main(): Promise<void> {
  const workers = 4;
  const iterations = 200_000;

  console.log(`\n${workers} workers × ${iterations.toLocaleString('en-US')} increments on a SharedArrayBuffer\n`);

  const racy = await run({ atomic: false, workers, iterations });
  const safe = await run({ atomic: true, workers, iterations });

  report(racy);
  report(safe);

  console.log(
    '\nThe racy run loses updates because load-add-store is not one operation.\n' +
      'Atomics.add is a single atomic read-modify-write, so the safe run always totals exactly.\n' +
      'The lost count varies per run; that is why tests assert on structure, not on a racing number.\n',
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
