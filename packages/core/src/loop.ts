export interface GameLoopCallbacks {
  /** Fixed-timestep update (physics/gameplay), called zero or more times per frame. */
  onFixedUpdate?: (dt: number) => void;
  /** Once per rendered frame, after all fixed updates for that frame. */
  onRender?: (alpha: number, dt: number) => void;
}

export interface GameLoop {
  start(): void;
  stop(): void;
  readonly running: boolean;
}

const FIXED_DT = 1 / 60;
const MAX_FRAME_TIME = 0.25;

export function createGameLoop(callbacks: GameLoopCallbacks): GameLoop {
  let running = false;
  let rafHandle = 0;
  let lastTime = 0;
  let accumulator = 0;

  function tick(now: number): void {
    if (!running) return;
    const dt = Math.min((now - lastTime) / 1000, MAX_FRAME_TIME);
    lastTime = now;
    accumulator += dt;

    while (accumulator >= FIXED_DT) {
      callbacks.onFixedUpdate?.(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    callbacks.onRender?.(accumulator / FIXED_DT, dt);
    rafHandle = requestAnimationFrame(tick);
  }

  return {
    get running() {
      return running;
    },
    start() {
      if (running) return;
      running = true;
      lastTime = performance.now();
      accumulator = 0;
      rafHandle = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(rafHandle);
    },
  };
}
