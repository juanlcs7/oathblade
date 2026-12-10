import type { ElementalReactionId } from './ElementalReactions'

export const TELEMETRY_WINDOW_SEC = 5.0

interface DamageSample {
  timeSec: number
  amount: number
}

export interface CombatTelemetrySnapshot {
  rollingDps: number
  maxSingleHit: number
  lastReactionId: ElementalReactionId | null
}

export class CombatTelemetryTracker {
  private samples: DamageSample[] = []
  private lastNowSec = 0
  private _maxSingleHit = 0
  private _lastReactionId: ElementalReactionId | null = null

  private prune(nowSec: number): void {
    const cutoff = nowSec - TELEMETRY_WINDOW_SEC
    while (this.samples.length > 0 && this.samples[0].timeSec < cutoff) {
      this.samples.shift()
    }
  }

  recordDamageDealt(amount: number, reaction: ElementalReactionId | undefined, nowSec: number): void {
    if (!Number.isFinite(nowSec)) return
    this.lastNowSec = Math.max(this.lastNowSec, nowSec)
    this.prune(this.lastNowSec)
    if (Number.isFinite(amount) && amount > 0) {
      this.samples.push({ timeSec: nowSec, amount })
      if (amount > this._maxSingleHit) this._maxSingleHit = amount
    }
    if (reaction) {
      this._lastReactionId = reaction
    }
  }

  recordReaction(reaction: ElementalReactionId): void {
    this._lastReactionId = reaction
  }

  get rollingDps(): number {
    this.prune(this.lastNowSec)
    let total = 0
    for (let i = 0; i < this.samples.length; i++) total += this.samples[i].amount
    return Number((total / TELEMETRY_WINDOW_SEC).toFixed(1))
  }

  get maxSingleHit(): number {
    return this._maxSingleHit
  }

  get lastReactionId(): ElementalReactionId | null {
    return this._lastReactionId
  }

  getSnapshot(nowSec = this.lastNowSec): CombatTelemetrySnapshot {
    if (Number.isFinite(nowSec)) {
      this.lastNowSec = Math.max(this.lastNowSec, nowSec)
      this.prune(this.lastNowSec)
    }
    return {
      rollingDps: this.rollingDps,
      maxSingleHit: this._maxSingleHit,
      lastReactionId: this._lastReactionId,
    }
  }

  reset(): void {
    this.samples = []
    this.lastNowSec = 0
    this._maxSingleHit = 0
    this._lastReactionId = null
  }
}
