export type MirrorOathDamageSource = 'direct_attack' | 'parry_deflect' | 'elemental_reaction'

export function applyMirrorOathDamageRule({ source }: { rawDamage: number; source: MirrorOathDamageSource }): number {
  return source === 'parry_deflect' ? 120 : source === 'elemental_reaction' ? 140 : 1
}

