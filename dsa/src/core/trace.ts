/**
 * A trace is a recorded list of algorithm events. Demos replay it; tests ignore
 * it. Keeping it out of the algorithm's return value means the same code is
 * both teachable and testable.
 */
export interface TraceEvent {
  type: string;
  message: string;
  /** Array indices the renderer should highlight. */
  indices?: number[];
  /** Named cursors, e.g. { i: 3, j: 7 }. */
  pointers?: Record<string, number | null>;
  /** Arbitrary renderer data. */
  meta?: Record<string, unknown>;
}

export class Trace {
  readonly events: TraceEvent[] = [];

  emit(event: TraceEvent): void {
    this.events.push(event);
  }

  get length(): number {
    return this.events.length;
  }
}
