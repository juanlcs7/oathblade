import { GAME_CONFIG } from '../../shared/types'

const { FIXED_DT } = GAME_CONFIG
const MAX_FRAME_SECONDS = 0.1

export class SimulationClock {
  private accumulator = 0
  private ticks = 0

  get tickCount(): number {
    return this.ticks
  }

  get elapsedTime(): number {
    return this.ticks * FIXED_DT
  }

  advance(rawDeltaSeconds: number, onTick: (dt: number, tick: number) => void): number {
    const delta = Number.isNaN(rawDeltaSeconds) ? 0 : rawDeltaSeconds
    this.accumulator += Math.max(0, Math.min(delta, MAX_FRAME_SECONDS))

    // Compensa o arredondamento ao somar frações de um tick.
    const steps = Math.floor((this.accumulator + Number.EPSILON) / FIXED_DT)
    for (let step = 0; step < steps; step++) {
      this.accumulator -= FIXED_DT
      onTick(FIXED_DT, ++this.ticks)
    }
    if (this.accumulator < Number.EPSILON) this.accumulator = 0
    return this.accumulator / FIXED_DT
  }
}
