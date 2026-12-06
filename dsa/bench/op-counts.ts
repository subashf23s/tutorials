/**
 * Deterministic operation-count report.
 *
 * This is not a benchmark in the wall-clock sense. It prints the counts the
 * course actually grades, so you can see growth classes and spot regressions
 * without a noisy laptop.
 *
 *   npm run bench
 */
import { binarySearch } from '../src/algorithms/searching/binary';
import { linearSearch } from '../src/algorithms/searching/linear';
import { insertionSort } from '../src/algorithms/sorting/insertion';
import { mergeSort } from '../src/algorithms/sorting/merge';
import { selectionSort } from '../src/algorithms/sorting/selection';
import { numberComparator } from '../src/core/comparator';
import { Counter } from '../src/core/counter';
import { createRng } from '../src/core/rng';
import { hashString } from '../src/structures/hash';
import { createHashMap } from '../src/structures/hash-map';

function pad(value: string | number, width: number): string {
  return String(value).padStart(width);
}

function ratio(current: number, previous: number): string {
  if (previous === 0) return current === 0 ? '—' : '∞';
  return `${(current / previous).toFixed(2)}×`;
}

function table(
  title: string,
  columns: readonly string[],
  rows: ReadonlyArray<ReadonlyArray<string | number>>,
): void {
  console.log(`\n${title}`);
  console.log(columns.map((column) => pad(column, 14)).join(''));
  for (const row of rows) console.log(row.map((cell) => pad(cell, 14)).join(''));
}

const sizes = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];

/* ------------------------------------------------------------- searching */

{
  const rows: Array<Array<string | number>> = [];
  let previousLinear = 0;
  let previousBinary = 0;

  for (const n of sizes) {
    const items = Array.from({ length: n }, (_value, index) => index);
    const linearCounter = new Counter();
    linearSearch(items, n, linearCounter.comparator(numberComparator), linearCounter);

    const binaryCounter = new Counter();
    binarySearch(items, n, binaryCounter.comparator(numberComparator), binaryCounter);

    rows.push([n, linearCounter.comparisons, ratio(linearCounter.comparisons, previousLinear), binaryCounter.comparisons, ratio(binaryCounter.comparisons, previousBinary)]);
    previousLinear = linearCounter.comparisons;
    previousBinary = binaryCounter.comparisons;
  }

  table('Search: target absent from a sorted array', ['n', 'linear cmp', 'ratio', 'binary cmp', 'ratio'], rows);
}

/* --------------------------------------------------------------- sorting */

{
  const rng = createRng(2026);
  const rows: Array<Array<string | number>> = [];

  for (const n of sizes.slice(2)) {
    const input = Array.from({ length: n }, () => rng.int(1000));
    const insertionCounter = new Counter();
    insertionSort([...input], insertionCounter.comparator(numberComparator), { counter: insertionCounter });

    const selectionCounter = new Counter();
    selectionSort([...input], selectionCounter.comparator(numberComparator), { counter: selectionCounter });

    const mergeCounter = new Counter();
    mergeSort([...input], mergeCounter.comparator(numberComparator), { counter: mergeCounter });

    rows.push([n, insertionCounter.comparisons, selectionCounter.comparisons, mergeCounter.comparisons]);
  }

  table('Sorting: random input, comparisons only', ['n', 'insertion', 'selection', 'merge'], rows);
}

/* ---------------------------------------------------------------- hashing */

{
  const rows: Array<Array<string | number>> = [];
  const rng = createRng(7);

  for (const n of [8, 16, 32, 64, 128, 256, 512, 1024]) {
    const counter = new Counter();
    const map = createHashMap<string, number>(hashString, undefined, 8, counter);
    for (let index = 0; index < n; index++) map.set(`key-${index}`, index);

    const insertProbes = counter.probes;
    counter.reset();
    for (let index = 0; index < n; index++) map.get(`key-${index}`);
    const lookupProbes = counter.probes;

    rows.push([n, map.capacity, map.stats.collisions, insertProbes, lookupProbes, (lookupProbes / n).toFixed(2)]);
  }

  table('Hashing: FNV-1a, chaining, 75% growth', ['n', 'capacity', 'collisions', 'insert probes', 'lookup probes', 'per lookup'], rows);
}

/* ------------------------------------------------------------- adjacency */

{
  const rows: Array<Array<string | number>> = [];
  for (const n of [16, 64, 256, 1024]) {
    rows.push([n, n * n, 2 * n]);
  }
  table('Graph storage: edges for n nodes (dense vs sparse)', ['n', 'matrix cells', 'list entries'], rows);
}

console.log('\nCounts are integer and reproducible. Compare ratios, not milliseconds.\n');
