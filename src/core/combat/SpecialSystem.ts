import { WAND_OF_WANDS_SPECIAL_CHARGE_BONUS } from '../progression/WandSystem'
import type { WizardState } from '../entities/Wizard'
import type { WorldCombatContext } from './CombatSystem'
import { activateSelectedUltimate, canActivateUltimate, type UltimateId } from './UltimateSystem'

export type { UltimateId }
export const SPECIAL_GAIN = { sparkHit: 4, spellHit: 8, elementalReaction: 15, parryOrGuardBreak: 20, damageTaken: 5 } as const

export function addSpecialCharge(wizard: WizardState, amount: number) {
  const echoBonus = wizard.wand?.wandOfWandsEquipped ? 1 + WAND_OF_WANDS_SPECIAL_CHARGE_BONUS : 1
  const gain = amount > 0 ? amount * wizard.specialChargeMultiplier * echoBonus : amount
  if (Number.isFinite(gain)) wizard.specialCharge = Math.max(0, Math.min(100, wizard.specialCharge + gain))
}

export function canCastUltimate(wizard: WizardState) {
  return canActivateUltimate(wizard)
}

export function castWizardUltimate(state: WorldCombatContext): boolean {
  return activateSelectedUltimate(state)
}
