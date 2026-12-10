import type { ResourceWallet, ResourceId } from './ResourceTypes'
import type { WandPartInstance } from '../wand/WandTypes'

export interface CraftingRecipe {
  id: string
  name: string
  description: string
  category: 'fusion' | 'forge'
  inputs: Partial<ResourceWallet>
  outputResource?: { resourceId: ResourceId; amount: number }
  outputWandPart?: Pick<WandPartInstance, 'templateId' | 'name' | 'slot' | 'rarity' | 'passives' | 'visualTheme'>
}

export const WORKSHOP_RECIPES: CraftingRecipe[] = [
  { id: 'rune_refine_bundle', name: 'Conjunto de Refino Rúnico', description: 'Troque runas por materiais de refino.',
    category: 'fusion', inputs: { runes: 3 }, outputResource: { resourceId: 'refineMaterials', amount: 18 } },
  { id: 'rune_rare_shards', name: 'Forja Rúnica de Estilhaços', description: 'Troque runas por estilhaços de peça rara.',
    category: 'fusion', inputs: { runes: 6 }, outputResource: { resourceId: 'rarePieceShards', amount: 10 } },
  { id: 'fuse_boss_fragment', name: 'Condensação de Fragmento', description: 'Condensa materiais de refino em um fragmento para despertar peças.',
    category: 'fusion', inputs: { refineMaterials: 15, coins: 150 }, outputResource: { resourceId: 'bossFragments', amount: 1 } },
  { id: 'transmute_mysterious_shard', name: 'Transmutação do Estilhaço Antigo', description: 'Extrai dois fragmentos de boss de uma relíquia antiga.',
    category: 'fusion', inputs: { mysteriousShards: 1, refineMaterials: 10, coins: 100 }, outputResource: { resourceId: 'bossFragments', amount: 2 } },
  { id: 'forge_rare_grip', name: 'Forja de Empunhadura Rara', description: 'Reúne estilhaços raros em uma empunhadura de nível 1.',
    category: 'forge', inputs: { rarePieceShards: 20, coins: 200 }, outputWandPart: {
      templateId: 'runic-ebony', name: 'Empunhadura Rara de Ébano Rúnico', slot: 'grip', rarity: 'rare', passives: [] } },
  { id: 'forge_epic_tip', name: 'Forja de Ponta Épica', description: 'Cria uma ponta de nível 1 com a passiva Fortuna Dourada.',
    category: 'forge', inputs: { epicPieceShards: 20, coins: 400 }, outputWandPart: {
      templateId: 'solar-crystal', name: 'Ponta Épica de Cristal Solar', slot: 'tip', rarity: 'epic', passives: ['golden_fortune'] } },
]

export function canCraftRecipe(recipe: CraftingRecipe, wallet: ResourceWallet): boolean {
  return (Object.keys(recipe.inputs) as ResourceId[]).every(id => wallet[id] >= recipe.inputs[id]!)
}

export function craftWorkshopRecipe(recipeId: string, wallet: ResourceWallet, wandInventory: WandPartInstance[], equipped: WandPartInstance[] = [])
  : { success: boolean; reason?: string; createdPart?: WandPartInstance } {
  const recipe = WORKSHOP_RECIPES.find(r => r.id === recipeId)
  if (!recipe) return { success: false, reason: 'unknown_recipe' }
  if (!canCraftRecipe(recipe, wallet)) return { success: false, reason: 'insufficient_resources' }
  for (const id of Object.keys(recipe.inputs) as ResourceId[]) wallet[id] -= recipe.inputs[id]!
  if (recipe.outputResource) wallet[recipe.outputResource.resourceId] += recipe.outputResource.amount
  const template = recipe.outputWandPart
  if (!template) return { success: true }
  const ids = new Set([...wandInventory, ...equipped].map(p => p.instanceId))
  let serial = 1
  const prefix = 'forge-' + template.templateId + '-'
  while (ids.has(prefix + serial)) serial++
  const createdPart: WandPartInstance = { ...template, instanceId: prefix + serial, level: 1, awakeningTier: 0,
    passives: [...template.passives], visualTheme: template.visualTheme && { ...template.visualTheme } }
  wandInventory.push(createdPart)
  return { success: true, createdPart }
}
