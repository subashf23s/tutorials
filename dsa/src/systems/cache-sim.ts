export interface CacheAccess {
  row: number;
  column: number;
  address: number;
  line: number;
  hit: boolean;
}

export interface CacheStats {
  hits: number;
  misses: number;
  accesses: number;
}

/**
 * A small LRU cache model: `cacheLines` slots, each holding `lineSize`
 * contiguous elements. Addresses are row-major.
 */
export function traceTraversal(
  matrix: readonly (readonly number[])[],
  order: 'row' | 'column',
  cacheLines = 8,
  lineSize = 8,
): CacheAccess[] {
  const rows = matrix.length;
  const columns = rows > 0 ? matrix[0]!.length : 0;
  const capacity = Math.max(1, cacheLines);
  const lineWidth = Math.max(1, lineSize);
  // An array is the LRU list, most-recent last. Capacity is tiny, so indexOf
  // is cheaper and clearer than a second data structure here.
  const cache: number[] = [];
  const accesses: CacheAccess[] = [];

  const touch = (row: number, column: number): void => {
    const address = row * columns + column;
    const line = Math.floor(address / lineWidth);
    const at = cache.indexOf(line);
    const hit = at >= 0;

    if (hit) {
      cache.splice(at, 1);
      cache.push(line);
    } else {
      cache.push(line);
      if (cache.length > capacity) cache.shift();
    }

    accesses.push({ row, column, address, line, hit });
  };

  if (order === 'row') {
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) touch(row, column);
    }
  } else {
    for (let column = 0; column < columns; column++) {
      for (let row = 0; row < rows; row++) touch(row, column);
    }
  }

  return accesses;
}

export function simulateTraversal(
  matrix: readonly (readonly number[])[],
  order: 'row' | 'column',
  cacheLines = 8,
  lineSize = 8,
): CacheStats {
  const accesses = traceTraversal(matrix, order, cacheLines, lineSize);
  let hits = 0;
  for (const access of accesses) if (access.hit) hits++;
  return { hits, misses: accesses.length - hits, accesses: accesses.length };
}

export function makeMatrix(size: number): number[][] {
  return Array.from({ length: size }, (_row, row) =>
    Array.from({ length: size }, (_column, column) => row * size + column),
  );
}
