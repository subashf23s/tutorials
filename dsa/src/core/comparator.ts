export type Comparator<T> = (a: T, b: T) => number;

export const numberComparator: Comparator<number> = (a, b) => a - b;

export const stringComparator: Comparator<string> = (a, b) =>
  a < b ? -1 : a > b ? 1 : 0;

export const reverseComparator =
  <T>(base: Comparator<T>): Comparator<T> =>
  (a, b) =>
    base(b, a);
