import type { TraceEvent } from '../core/trace';

export interface StepperOptions {
  interval?: number;
  onRender: (event: TraceEvent | null, index: number) => void;
  onEnd?: () => void;
}

/**
 * Replays a recorded trace. Keyboard controls are wired by the page shell:
 * Space toggles, ArrowRight steps, ArrowLeft steps back, R resets.
 */
export class Stepper {
  private index = -1;
  private timer: number | null = null;
  private interval: number;

  constructor(
    private readonly events: readonly TraceEvent[],
    private readonly options: StepperOptions,
  ) {
    this.interval = options.interval ?? 450;
    options.onRender(null, -1);
  }

  get length(): number {
    return this.events.length;
  }

  get position(): number {
    return this.index;
  }

  get playing(): boolean {
    return this.timer !== null;
  }

  current(): TraceEvent | null {
    return this.index >= 0 ? this.events[this.index] ?? null : null;
  }

  play(): void {
    if (this.timer !== null) return;
    if (this.index >= this.events.length - 1) this.index = -1;
    this.tick();
    if (this.timer === null && this.index < this.events.length - 1) {
      this.timer = window.setInterval(() => this.tick(), this.interval);
    }
  }

  pause(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  toggle(): void {
    if (this.playing) this.pause();
    else this.play();
  }

  stepForward(): void {
    this.pause();
    if (this.index < this.events.length - 1) {
      this.index++;
      this.render();
    } else {
      this.options.onEnd?.();
    }
  }

  stepBack(): void {
    this.pause();
    if (this.index >= 0) {
      this.index--;
      this.render();
    }
  }

  reset(): void {
    this.pause();
    this.index = -1;
    this.render();
  }

  seek(index: number): void {
    this.pause();
    this.index = Math.max(-1, Math.min(index, this.events.length - 1));
    this.render();
  }

  setInterval(ms: number): void {
    this.interval = ms;
    if (this.timer !== null) {
      this.pause();
      this.play();
    }
  }

  destroy(): void {
    this.pause();
  }

  private tick(): void {
    if (this.index >= this.events.length - 1) {
      this.pause();
      this.options.onEnd?.();
      return;
    }
    this.index++;
    this.render();
  }

  private render(): void {
    this.options.onRender(this.current(), this.index);
  }
}
