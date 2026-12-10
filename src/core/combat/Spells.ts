export type SpellId = 'ignis' | 'glacius' | 'depulso' | 'fulmen' | 'herbivicus' | 'aqua'
export type SpellLoadout = [SpellId, SpellId, SpellId, SpellId]
export const SPELL_LOADOUT_PRESETS: Record<'kinetic_frost' | 'nature_storm', SpellLoadout> = {
  kinetic_frost: ['ignis', 'glacius', 'depulso', 'fulmen'],
  nature_storm: ['herbivicus', 'ignis', 'aqua', 'fulmen'],
}
export interface SpellDefinition {
  name: string
  magicCost: number
  cooldownSec: number
  damage: number
  stabilityDamage: number
}
export const SPELL_CATALOG: Record<SpellId, SpellDefinition> = {
  herbivicus: { name: 'Herbivicus', magicCost: 20, cooldownSec: 2.4, damage: 12, stabilityDamage: 18 },
  aqua: { name: 'Aqua', magicCost: 18, cooldownSec: 2, damage: 10, stabilityDamage: 14 },
  ignis: { name: 'Ignis', magicCost: 22, cooldownSec: 1.8, damage: 26, stabilityDamage: 20 },
  glacius: { name: 'Glacius', magicCost: 20, cooldownSec: 2.2, damage: 18, stabilityDamage: 25 },
  depulso: { name: 'Depulso', magicCost: 18, cooldownSec: 2, damage: 14, stabilityDamage: 35 },
  fulmen: { name: 'Fulmen', magicCost: 35, cooldownSec: 3.5, damage: 38, stabilityDamage: 42 },
}
export const SPELLS = SPELL_CATALOG
