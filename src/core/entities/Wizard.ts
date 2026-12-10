import type { Vector2D } from '../../shared/types'
import { SPELL_LOADOUT_PRESETS, type SpellId } from '../combat/Spells'

import { createStability, type StabilityState } from '../combat/StabilitySystem'

import { computeWizardStats, createInitialStatSources } from '../progression/StatsCalculator'
import type { ComputedWizardStats, StatSourceBreakdown } from '../progression/StatsTypes'

import { createDefaultWizardAppearance, type WizardAppearance } from '../character/HouseSystem'
import { computeEquippedWandEffects, createStarterWandLoadout } from '../wand/WandCalculator'
import type { EquippedWandState, WandVisualTheme, WandPassiveId } from '../wand/WandTypes'

export interface WizardState extends StabilityState {
  appearance: WizardAppearance
  equippedWand: EquippedWandState
  wandVisualTheme: WandVisualTheme
  activeWandPassives: WandPassiveId[]
  specialChargeMultiplier: number
  statuses: import('./CombatTarget').CombatTargetState['statuses']
  statSources: StatSourceBreakdown
  computedStats: ComputedWizardStats
  id: string
  position: Vector2D
  velocity: Vector2D
  radius: number
  moveSpeed: number
  facingAngle: number
  hp: number
  maxHp: number
  magic: number
  maxMagic: number
  magicRegenPerSec: number
  primaryCooldownRemaining: number
  shieldActive: boolean
  specialCharge: number
  equippedUltimate: import('../combat/UltimateSystem').UltimateId
  phoenixAegisRemaining: number
  equippedSpells: [SpellId, SpellId, SpellId, SpellId]
  spellCooldowns: [number, number, number, number]
  dashTimer: number
  dashCooldownRemaining: number
  invulnerableTimer: number
  dashDirection: Vector2D
  parryWindowRemaining: number
  shieldLockoutTimer: number
}

export interface MovementIntent {
  moveX: number
  moveY: number
  aimDirection: Vector2D | null
}

export function createWizard(x: number, y: number, equippedWand = createStarterWandLoadout().equipped): WizardState {
  const statSources = createInitialStatSources()
  const effects = computeEquippedWandEffects(equippedWand)
  statSources.wandBonuses = effects.attributeBonuses
  const computedStats = computeWizardStats(statSources, effects.magicRegenBonus)
  return {
    appearance: createDefaultWizardAppearance(),
    statuses: {}, statSources, computedStats, equippedWand, wandVisualTheme: effects.visualTheme,
    specialChargeMultiplier: effects.specialChargeMultiplier, activeWandPassives: effects.activePassives,
    id: 'player',
    ...createStability(),
    position: { x, y },
    velocity: { x: 0, y: 0 },
    radius: 18,
    moveSpeed: 240,
    facingAngle: 0,
    hp: computedStats.maxHp,
    maxHp: computedStats.maxHp,
    magic: 50,
    maxMagic: computedStats.maxMagic,
    magicRegenPerSec: computedStats.magicRegenPerSec,
    primaryCooldownRemaining: 0,
    shieldActive: false,
    specialCharge: 0, equippedUltimate: 'astral_beam', phoenixAegisRemaining: 0,
    equippedSpells: [...SPELL_LOADOUT_PRESETS.kinetic_frost],
    spellCooldowns: [0, 0, 0, 0],
    dashTimer: 0, dashCooldownRemaining: 0, invulnerableTimer: 0, dashDirection: { x: 1, y: 0 },
    parryWindowRemaining: 0,
    shieldLockoutTimer: 0,
  }
}

export function clampWizardVitals(wizard: WizardState): void {
  const maxHp = Number.isFinite(wizard.maxHp) && wizard.maxHp > 0 ? wizard.maxHp : 1
  const maxMagic = Number.isFinite(wizard.maxMagic) && wizard.maxMagic >= 0 ? wizard.maxMagic : 0
  const maxStability = Number.isFinite(wizard.maxStability) && wizard.maxStability > 0 ? wizard.maxStability : 1
  wizard.hp = Number.isFinite(wizard.hp) ? Math.max(0, Math.min(maxHp, wizard.hp)) : maxHp
  wizard.magic = Number.isFinite(wizard.magic) ? Math.max(0, Math.min(maxMagic, wizard.magic)) : 0
  wizard.stability = Number.isFinite(wizard.stability) ? Math.max(0, Math.min(maxStability, wizard.stability)) : maxStability
  wizard.specialCharge = Number.isFinite(wizard.specialCharge) ? Math.max(0, Math.min(100, wizard.specialCharge)) : 0
}

export function recalculateWizardStats(wizard: WizardState): void {
  const effects = computeEquippedWandEffects(wizard.equippedWand)
  wizard.statSources.wandBonuses = effects.attributeBonuses
  wizard.activeWandPassives = effects.activePassives
  wizard.specialChargeMultiplier = effects.specialChargeMultiplier
  wizard.wandVisualTheme = effects.visualTheme
  const stats = computeWizardStats(wizard.statSources, effects.magicRegenBonus)
  const hpFraction = wizard.maxHp > 0 && Number.isFinite(wizard.hp) ? wizard.hp / wizard.maxHp : 0
  wizard.hp = Math.min(stats.maxHp, Math.max(0, hpFraction * stats.maxHp))
  wizard.maxHp = stats.maxHp
  wizard.magic = Math.min(Number.isFinite(wizard.magic) ? wizard.magic : 0, stats.maxMagic)
  wizard.maxMagic = stats.maxMagic
  wizard.magicRegenPerSec = stats.magicRegenPerSec
  wizard.computedStats = stats
  clampWizardVitals(wizard)
}

export function restoreMagic(wizard: WizardState, amount: number): void {
  if (!Number.isFinite(amount) || amount < 0) return
  wizard.magic = Math.max(0, Math.min(wizard.maxMagic, wizard.magic + amount))
}

export function consumeMagic(wizard: WizardState, amount: number): boolean {
  if (!Number.isFinite(amount) || amount < 0 || wizard.magic < amount) return false
  wizard.magic -= amount
  return true
}

export function updateWizardMovement(wizard: WizardState, intent: MovementIntent, dt: number): void {
  if (dt <= 0 || !Number.isFinite(dt)) return
  const { moveX, moveY, aimDirection } = intent
  const magnitude = Math.hypot(moveX, moveY)
  const speed = wizard.moveSpeed / Math.max(1, magnitude)
  const response = -Math.expm1(-(magnitude > 0 ? 22 : 30) * dt)
  const v = wizard.velocity
  v.x += (moveX * speed - v.x) * response
  v.y += (moveY * speed - v.y) * response
  if (magnitude === 0 && Math.hypot(v.x, v.y) < 0.01) {
    v.x = 0
    v.y = 0
  }
  wizard.position.x += v.x * dt
  wizard.position.y += v.y * dt

  if (aimDirection && (aimDirection.x !== 0 || aimDirection.y !== 0)) {
    wizard.facingAngle = Math.atan2(aimDirection.y, aimDirection.x)
  } else if (magnitude > 0) {
    wizard.facingAngle = Math.atan2(moveY, moveX)
  }
}
