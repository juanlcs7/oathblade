import { SPELLS, type SpellId } from '../../core/combat/Spells'

export function SpellLabel({ id, remaining, magic, hotkey }: { id: SpellId; remaining: number; magic: number; hotkey?: string }) {
  const spell = SPELLS[id]
  return <span className="spell-label" data-low={magic < spell.magicCost}>
    <strong style={{ color: spell.color }}>{hotkey ? `${hotkey} · ${spell.name}` : spell.name}</strong>
    <small>{spell.magicCost}</small>
    <span className="spell-clock" style={{ width: `${100 * Math.min(1, remaining / spell.cooldownSec)}%`, background: spell.color }} />
  </span>
}
