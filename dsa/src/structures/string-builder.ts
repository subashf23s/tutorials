/**
 * Append-only string builder. Repeated `+=` makes a new string every time;
 * joining once at the end is the cheap version of the same result.
 */
export class StringBuilder {
  private readonly parts: string[] = [];
  private total = 0;
  private renders = 0;

  append(part: string): this {
    this.parts.push(part);
    this.total += part.length;
    return this;
  }

  toString(): string {
    this.renders++;
    return this.parts.join('');
  }

  get length(): number {
    return this.total;
  }

  /** How many times the whole result was materialised. */
  get copyCount(): number {
    return this.renders;
  }

  get partCount(): number {
    return this.parts.length;
  }
}

/**
 * The naive alternative, instrumented. `copied` counts characters copied by
 * each `+=`, which is what makes the quadratic behaviour visible.
 */
export function concatCost(parts: readonly string[]): { value: string; copied: number } {
  let value = '';
  let copied = 0;
  for (const part of parts) {
    copied += value.length + part.length;
    value += part;
  }
  return { value, copied };
}
