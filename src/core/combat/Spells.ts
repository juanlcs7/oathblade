export type SpellId = 'ignis' | 'glacius' | 'depulso' | 'fulmen' | 'ventus' | 'accio' | 'herbivicus' | 'aqua'
export type SpellLoadout = [SpellId, SpellId, SpellId, SpellId]
export const SPELL_LOADOUT_PRESETS: Record<'kinetic_frost' | 'nature_storm', SpellLoadout> = {
  kinetic_frost: ['ignis', 'glacius', 'depulso', 'fulmen'],
  nature_storm: ['herbivicus', 'ignis', 'aqua', 'fulmen'],
}
export const GRIMOIRE_SPELL_IDS: readonly SpellId[] = ['ignis', 'glacius', 'depulso', 'fulmen', 'ventus', 'accio']
export interface SpellDefinition {
  name: string
  element: string
  color: string
  description: string
  magicCost: number
  cooldownSec: number
  damage: number
  stabilityDamage: number
}
export const SPELL_CATALOG: Record<SpellId, SpellDefinition> = {
  ignis: {
    name: 'Ignis',
    element: 'Fogo',
    color: '#fb923c',
    description: 'Projétil flamejante que aplica Queimadura (3s) e acende mecanismos rúnicos.',
    magicCost: 22,
    cooldownSec: 1.8,
    damage: 26,
    stabilityDamage: 20,
  },
  glacius: {
    name: 'Glacius',
    element: 'Gelo',
    color: '#38bdf8',
    description: 'Cone glacial que desacelera inimigos (Congelado) e prepara Estilhaçar.',
    magicCost: 20,
    cooldownSec: 2.2,
    damage: 18,
    stabilityDamage: 25,
  },
  depulso: {
    name: 'Depulso',
    element: 'Cinética',
    color: '#c084fc',
    description: 'Onda de repulsão de alto impacto na Estabilidade; detona Estilhaçar e Impacto Balístico.',
    magicCost: 18,
    cooldownSec: 2,
    damage: 14,
    stabilityDamage: 35,
  },
  fulmen: {
    name: 'Fulmen',
    element: 'Raio',
    color: '#facc15',
    description: 'Raio instantâneo de longo alcance (560 px) capaz de iniciar Choque de Feixes e Sobrecarga.',
    magicCost: 35,
    cooldownSec: 3.5,
    damage: 38,
    stabilityDamage: 42,
  },
  ventus: {
    name: 'Ventus',
    element: 'Vento',
    color: '#34d399',
    description: 'Rajada ciclônica que amplifica fogo em Pira Ardente e eletricidade em Sobrecarga.',
    magicCost: 18,
    cooldownSec: 2.1,
    damage: 15,
    stabilityDamage: 22,
  },
  accio: {
    name: 'Accio',
    element: 'Gravidade',
    color: '#f472b6',
    description: 'Pulso gravitacional que puxa e suspende o alvo (Levitado), preparando Impacto Balístico.',
    magicCost: 16,
    cooldownSec: 2.3,
    damage: 12,
    stabilityDamage: 20,
  },
  herbivicus: {
    name: 'Herbivicus',
    element: 'Natureza',
    color: '#4ade80',
    description: 'Vinhas arcanas que enraízam inimigos no local e preparam Pira Ardente.',
    magicCost: 20,
    cooldownSec: 2.4,
    damage: 12,
    stabilityDamage: 18,
  },
  aqua: {
    name: 'Aqua',
    element: 'Água',
    color: '#60a5fa',
    description: 'Onda aquática que encharca alvos em área e prepara Sobrecarga elétrica.',
    magicCost: 18,
    cooldownSec: 2,
    damage: 10,
    stabilityDamage: 14,
  },
}
export const SPELLS = SPELL_CATALOG
