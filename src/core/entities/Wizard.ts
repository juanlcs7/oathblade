import type { Vector2D } from '../../shared/types'
import { SPELL_LOADOUT_PRESETS, type SpellId } from '../combat/Spells'

import { createStability, type StabilityState } from '../combat/StabilitySystem'

import { computeWizardStats, createInitialStatSources } from '../progression/StatsCalculator'
import type { ComputedWizardStats, StatSourceBreakdown } from '../progression/StatsTypes'

import { createDefaultWizardAppearance, type WizardAppearance } from '../character/HouseSystem'
import { createInitialWardrobeState, type WardrobeState } from '../appearance/WardrobeSystem'
import { createInitialTransmogState, type TransmogState } from '../appearance/TransmogSystem'
import {
  computeWandStats,
  createInitialWandState,
  WAND_CORE_CATALOG,
  type WandState,
} from '../progression/WandSystem'
import { computeEquippedWandEffects, createStarterWandLoadout } from '../wand/WandCalculator'
import type { EquippedWandState, WandVisualTheme, WandPassiveId } from '../wand/WandTypes'

export type Facing8Dir =
  | 'down'
  | 'down_left'
  | 'left'
  | 'up_left'
  | 'up'
  | 'up_right'
  | 'right'
  | 'down_right'

export type WizardVisualActionState =
  | 'idle'
  | 'walking'
  | 'combat_stance'
  | 'attacking'
  | 'shielding'
  | 'dodging'

export function facing8DirFromVector(vx: number, vy: number, fallbackAngle: number): Facing8Dir {
  const speed = Math.hypot(vx, vy)
  const angle = speed > 10 ? Math.atan2(vy, vx) : fallbackAngle
  const deg = (angle * 180) / Math.PI
  if (deg >= -22.5 && deg < 22.5) return 'right'
  if (deg >= 22.5 && deg < 67.5) return 'down_right'
  if (deg >= 67.5 && deg < 112.5) return 'down'
  if (deg >= 112.5 && deg < 157.5) return 'down_left'
  if (deg >= 157.5 || deg < -157.5) return 'left'
  if (deg >= -157.5 && deg < -112.5) return 'up_left'
  if (deg >= -112.5 && deg < -67.5) return 'up'
  return 'up_right'
}

export function resolveWizardVisualActionState(
  wizard: Pick<WizardState, 'dashTimer' | 'shieldActive' | 'velocity'>,
  isCasting: boolean,
  inCombatStance: boolean,
): WizardVisualActionState {
  if (wizard.dashTimer > 0) return 'dodging'
  if (wizard.shieldActive) return 'shielding'
  if (isCasting) return 'attacking'
  if (Math.hypot(wizard.velocity.x, wizard.velocity.y) > 12) return 'walking'
  if (inCombatStance) return 'combat_stance'
  return 'idle'
}

export interface WizardState extends StabilityState {
  appearance: WizardAppearance
  wardrobe: WardrobeState
  transmog: TransmogState
  facing8Dir: Facing8Dir
  equippedWand: EquippedWandState
  wand: WandState
  wandVisualTheme: WandVisualTheme
  activeWandPassives: WandPassiveId[]
  specialChargeMultiplier: number
  spellCooldownMultiplier: number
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
  const defaultAppearance = createDefaultWizardAppearance()
  const initialWardrobe = createInitialWardrobeState(defaultAppearance)
  return {
    appearance: defaultAppearance,
    wardrobe: initialWardrobe,
    transmog: createInitialTransmogState(initialWardrobe),
    facing8Dir: 'down',
    statuses: {}, statSources, computedStats, equippedWand, wand: createInitialWandState(), wandVisualTheme: effects.visualTheme,
    specialChargeMultiplier: effects.specialChargeMultiplier, spellCooldownMultiplier: 1, activeWandPassives: effects.activePassives,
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

export interface RecalculateWizardStatsOptions {
  relicBonuses?: import('../progression/StatsTypes').AttributeValues
  stabilityBonus?: number
  cooldownReduction?: number
  combatPowerOverride?: number
}

export function recalculateWizardStats(wizard: WizardState, options?: RecalculateWizardStatsOptions): void {
  const effects = computeEquippedWandEffects(wizard.equippedWand)
  const wandStats = computeWandStats(wizard.wand)
  wizard.statSources.wandBonuses = {
    hp: effects.attributeBonuses.hp + wandStats.attributesDelta.hp,
    attack: effects.attributeBonuses.attack + wandStats.attributesDelta.attack,
    defense: effects.attributeBonuses.defense + wandStats.attributesDelta.defense,
    magic: effects.attributeBonuses.magic + wandStats.attributesDelta.magic,
    critDamage: Number((effects.attributeBonuses.critDamage + wandStats.attributesDelta.critDamage).toFixed(4)),
    goldGain: effects.attributeBonuses.goldGain + wandStats.attributesDelta.goldGain,
  }
  if (options?.relicBonuses) {
    wizard.statSources.relicBonuses = { ...options.relicBonuses }
  }
  wizard.activeWandPassives = effects.activePassives
  wizard.specialChargeMultiplier = Number(
    (effects.specialChargeMultiplier + (wandStats.pcDelta > 0 ? wandStats.specialChargeBonus : 0)).toFixed(4),
  )
  const isCustomWand =
    wizard.wand.upgradeLevel > 1 ||
    wizard.wand.rarityTier !== 'apprentice' ||
    wizard.wand.ceremonyCompleted ||
    wizard.wand.woodId !== 'holly' ||
    wizard.wand.coreId !== 'phoenix_feather'
  if (isCustomWand) {
    const coreMeta = WAND_CORE_CATALOG[wizard.wand.coreId]
    wizard.wandVisualTheme = {
      primaryColor: coreMeta.auraColor,
      trailColor: coreMeta.trailColor,
      shieldColor: coreMeta.glowColor,
      hasUltimateAura: wizard.wand.rarityTier === 'legendary' || wizard.wand.rarityTier === 'mythic',
    }
  } else {
    wizard.wandVisualTheme = effects.visualTheme
  }
  const totalCooldownReduction = (options?.cooldownReduction ?? 0) + wandStats.cooldownReductionDelta
  if (options?.cooldownReduction !== undefined || wandStats.cooldownReductionDelta > 0) {
    wizard.spellCooldownMultiplier = Math.max(0.55, Number((1 - totalCooldownReduction).toFixed(4)))
  }
  const stats = computeWizardStats(
    wizard.statSources,
    effects.magicRegenBonus + (wandStats.pcDelta > 0 ? wandStats.magicRegenBonus : 0),
  )
  if (options?.combatPowerOverride !== undefined && Number.isFinite(options.combatPowerOverride)) {
    stats.combatPower = Math.round(options.combatPowerOverride)
  }
  const hpFraction = wizard.maxHp > 0 && Number.isFinite(wizard.hp) ? wizard.hp / wizard.maxHp : 0
  wizard.hp = Math.min(stats.maxHp, Math.max(0, hpFraction * stats.maxHp))
  wizard.maxHp = stats.maxHp
  wizard.magic = Math.min(Number.isFinite(wizard.magic) ? wizard.magic : 0, stats.maxMagic)
  wizard.maxMagic = stats.maxMagic
  wizard.magicRegenPerSec = stats.magicRegenPerSec
  if (options?.stabilityBonus !== undefined) {
    const nextMaxStability = 100 + Math.max(0, options.stabilityBonus)
    const stabFraction = wizard.maxStability > 0 && Number.isFinite(wizard.stability) ? wizard.stability / wizard.maxStability : 1
    wizard.maxStability = nextMaxStability
    wizard.stability = Math.min(nextMaxStability, Math.max(0, stabFraction * nextMaxStability))
  }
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
  wizard.facing8Dir = facing8DirFromVector(v.x, v.y, wizard.facingAngle)
}
