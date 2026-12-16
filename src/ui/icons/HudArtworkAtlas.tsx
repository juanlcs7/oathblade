import type { SpellId } from '../../core/combat/Spells'
import type { UltimateId } from '../../core/combat/UltimateSystem'
import type { GemType, PowerTierId, RelicSlotId } from '../../core/progression/RelicAndPowerSystem'
import type { AttributeKey } from '../../core/progression/StatsTypes'

export function PowerTierCrestIcon({
  tierId,
  size = 24,
}: {
  tierId: PowerTierId
  size?: number
}) {
  const palette: Record<PowerTierId, { frame: string; fill: string; core: string; wing: string }> = {
    arcane_initiate: { frame: '#475569', fill: '#64748b', core: '#e2e8f0', wing: '#94a3b8' },
    academy_duelist: { frame: '#0369a1', fill: '#0284c7', core: '#bae6fd', wing: '#38bdf8' },
    elite_guardian: { frame: '#6b21a8', fill: '#9333ea', core: '#f3e8ff', wing: '#c084fc' },
    elemental_grandmaster: { frame: '#b45309', fill: '#f59e0b', core: '#fef3c7', wing: '#fbbf24' },
    hogwarts_sovereign: { frame: '#991b1b', fill: '#ef4444', core: '#fef08a', wing: '#fbbf24' },
  }
  const c = palette[tierId]
  const hasWings = tierId !== 'arcane_initiate'
  const hasCrown = tierId === 'elemental_grandmaster' || tierId === 'hogwarts_sovereign'
  const hasAura = tierId === 'hogwarts_sovereign'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      {hasAura && (
        <>
          <rect x="2" y="2" width="2" height="2" fill="#fde047" />
          <rect x="20" y="2" width="2" height="2" fill="#fde047" />
          <rect x="11" y="1" width="2" height="2" fill="#fef08a" />
        </>
      )}
      {hasWings && (
        <>
          <rect x="1" y="6" width="5" height="2" fill={c.wing} />
          <rect x="2" y="8" width="4" height="3" fill={c.wing} />
          <rect x="3" y="11" width="3" height="2" fill={c.frame} />
          <rect x="18" y="6" width="5" height="2" fill={c.wing} />
          <rect x="18" y="8" width="4" height="3" fill={c.wing} />
          <rect x="18" y="11" width="3" height="2" fill={c.frame} />
        </>
      )}
      {hasCrown && (
        <>
          <rect x="8" y="3" width="2" height="2" fill="#fbbf24" />
          <rect x="11" y="2" width="2" height="3" fill="#fef08a" />
          <rect x="14" y="3" width="2" height="2" fill="#fbbf24" />
          <rect x="8" y="5" width="8" height="1" fill="#d97706" />
        </>
      )}
      {/* Escudo central */}
      <rect x="6" y="6" width="12" height="10" fill={c.frame} />
      <rect x="7" y="16" width="10" height="3" fill={c.frame} />
      <rect x="9" y="19" width="6" height="2" fill={c.frame} />
      <rect x="11" y="21" width="2" height="1" fill={c.frame} />

      <rect x="7" y="7" width="10" height="9" fill={c.fill} />
      <rect x="8" y="16" width="8" height="2" fill={c.fill} />
      <rect x="10" y="18" width="4" height="2" fill={c.fill} />

      {/* Gema central facetada */}
      <rect x="10" y="9" width="4" height="6" fill={c.core} />
      <rect x="9" y="10" width="6" height="4" fill={c.core} />
      <rect x="11" y="10" width="2" height="2" fill="#ffffff" />
    </svg>
  )
}

export function SpellMedallionIcon({
  spellId,
  size = 28,
}: {
  spellId: SpellId
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      {spellId === 'ignis' && (
        <>
          <rect x="11" y="2" width="2" height="3" fill="#dc2626" />
          <rect x="9" y="5" width="6" height="4" fill="#ef4444" />
          <rect x="7" y="9" width="10" height="6" fill="#f97316" />
          <rect x="6" y="13" width="12" height="5" fill="#ea580c" />
          <rect x="8" y="18" width="8" height="3" fill="#b91c1c" />
          <rect x="9" y="10" width="6" height="7" fill="#fbbf24" />
          <rect x="10" y="13" width="4" height="5" fill="#fef08a" />
          <rect x="11" y="15" width="2" height="2" fill="#ffffff" />
          <rect x="5" y="7" width="2" height="2" fill="#fb923c" />
          <rect x="17" y="6" width="2" height="2" fill="#fde047" />
        </>
      )}

      {spellId === 'glacius' && (
        <>
          <rect x="11" y="2" width="2" height="20" fill="#38bdf8" />
          <rect x="2" y="11" width="20" height="2" fill="#38bdf8" />
          <rect x="5" y="5" width="3" height="3" fill="#7dd3fc" />
          <rect x="16" y="5" width="3" height="3" fill="#7dd3fc" />
          <rect x="5" y="16" width="3" height="3" fill="#7dd3fc" />
          <rect x="16" y="16" width="3" height="3" fill="#7dd3fc" />
          <rect x="7" y="7" width="10" height="10" fill="#0284c7" />
          <rect x="8" y="8" width="8" height="8" fill="#38bdf8" />
          <rect x="9" y="9" width="6" height="6" fill="#bae6fd" />
          <rect x="11" y="10" width="2" height="4" fill="#ffffff" />
          <rect x="10" y="11" width="4" height="2" fill="#ffffff" />
        </>
      )}

      {spellId === 'fulmen' && (
        <>
          <rect x="12" y="2" width="6" height="3" fill="#eab308" />
          <rect x="10" y="5" width="6" height="3" fill="#facc15" />
          <rect x="7" y="8" width="7" height="3" fill="#fde047" />
          <rect x="5" y="11" width="14" height="3" fill="#fef08a" />
          <rect x="10" y="14" width="6" height="3" fill="#facc15" />
          <rect x="8" y="17" width="5" height="3" fill="#eab308" />
          <rect x="6" y="20" width="4" height="2" fill="#ca8a04" />
          <rect x="11" y="11" width="4" height="2" fill="#ffffff" />
        </>
      )}

      {spellId === 'ventus' && (
        <>
          <rect x="3" y="5" width="13" height="2" fill="#10b981" />
          <rect x="14" y="3" width="4" height="2" fill="#34d399" />
          <rect x="16" y="5" width="3" height="3" fill="#6ee7b7" />
          <rect x="2" y="10" width="17" height="3" fill="#34d399" />
          <rect x="5" y="11" width="11" height="1" fill="#ecfdf5" />
          <rect x="18" y="12" width="3" height="3" fill="#a7f3d0" />
          <rect x="4" y="16" width="12" height="2" fill="#059669" />
          <rect x="13" y="18" width="4" height="2" fill="#34d399" />
        </>
      )}

      {spellId === 'depulso' && (
        <>
          <rect x="3" y="9" width="3" height="6" fill="#9333ea" />
          <rect x="7" y="6" width="3" height="12" fill="#a855f7" />
          <rect x="12" y="4" width="3" height="16" fill="#c084fc" />
          <rect x="17" y="6" width="3" height="12" fill="#e9d5ff" />
          <rect x="13" y="8" width="2" height="8" fill="#ffffff" />
          <rect x="20" y="10" width="2" height="4" fill="#f5f3ff" />
        </>
      )}

      {spellId === 'accio' && (
        <>
          <rect x="6" y="3" width="12" height="2" fill="#22d3ee" />
          <rect x="3" y="5" width="3" height="14" fill="#06b6d4" />
          <rect x="18" y="5" width="3" height="14" fill="#06b6d4" />
          <rect x="6" y="19" width="12" height="2" fill="#0891b2" />
          <rect x="7" y="7" width="10" height="10" fill="#164e63" />
          <rect x="8" y="8" width="8" height="8" fill="#22d3ee" />
          <rect x="10" y="10" width="4" height="4" fill="#ecfeff" />
          <rect x="11" y="11" width="2" height="2" fill="#ffffff" />
        </>
      )}

      {spellId === 'herbivicus' && (
        <>
          <rect x="11" y="4" width="2" height="16" fill="#15803d" />
          <rect x="5" y="7" width="6" height="4" fill="#22c55e" />
          <rect x="13" y="9" width="6" height="4" fill="#4ade80" />
          <rect x="6" y="14" width="5" height="3" fill="#16a34a" />
          <rect x="13" y="15" width="5" height="3" fill="#22c55e" />
          <rect x="9" y="3" width="6" height="3" fill="#86efac" />
          <rect x="11" y="4" width="2" height="2" fill="#dcfce7" />
        </>
      )}

      {spellId === 'aqua' && (
        <>
          <rect x="11" y="2" width="2" height="4" fill="#38bdf8" />
          <rect x="9" y="6" width="6" height="4" fill="#0ea5e9" />
          <rect x="7" y="10" width="10" height="7" fill="#0284c7" />
          <rect x="8" y="17" width="8" height="3" fill="#0369a1" />
          <rect x="9" y="11" width="4" height="5" fill="#7dd3fc" />
          <rect x="10" y="12" width="2" height="2" fill="#f0f9ff" />
        </>
      )}
    </svg>
  )
}

export function ActionMedallionIcon({
  kind,
  size = 24,
}: {
  kind: 'shield' | 'dash' | UltimateId
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      {kind === 'shield' && (
        <>
          <rect x="4" y="3" width="16" height="10" fill="#0369a1" />
          <rect x="5" y="13" width="14" height="4" fill="#0369a1" />
          <rect x="7" y="17" width="10" height="3" fill="#0c4a6e" />
          <rect x="10" y="20" width="4" height="2" fill="#0c4a6e" />
          <rect x="6" y="5" width="12" height="9" fill="#38bdf8" />
          <rect x="8" y="14" width="8" height="3" fill="#0ea5e9" />
          <rect x="10" y="6" width="4" height="9" fill="#bae6fd" />
          <rect x="8" y="9" width="8" height="3" fill="#e0f2fe" />
          <rect x="11" y="8" width="2" height="4" fill="#ffffff" />
        </>
      )}

      {kind === 'dash' && (
        <>
          <rect x="2" y="7" width="10" height="2" fill="#7dd3fc" />
          <rect x="5" y="11" width="14" height="3" fill="#38bdf8" />
          <rect x="3" y="16" width="11" height="2" fill="#bae6fd" />
          <rect x="13" y="5" width="5" height="3" fill="#e0f2fe" />
          <rect x="17" y="8" width="5" height="4" fill="#ffffff" />
          <rect x="15" y="14" width="5" height="3" fill="#7dd3fc" />
        </>
      )}

      {kind === 'astral_beam' && (
        <>
          <rect x="2" y="9" width="16" height="6" fill="#0284c7" />
          <rect x="2" y="10" width="16" height="4" fill="#38bdf8" />
          <rect x="2" y="11" width="16" height="2" fill="#ffffff" />
          <rect x="15" y="5" width="6" height="14" fill="#f59e0b" />
          <rect x="17" y="7" width="4" height="10" fill="#fde047" />
          <rect x="18" y="10" width="2" height="4" fill="#ffffff" />
        </>
      )}

      {kind === 'meteor_shower' && (
        <>
          <rect x="14" y="2" width="7" height="3" fill="#fef08a" />
          <rect x="11" y="5" width="7" height="4" fill="#fb923c" />
          <rect x="7" y="9" width="9" height="9" fill="#dc2626" />
          <rect x="5" y="12" width="10" height="8" fill="#ea580c" />
          <rect x="7" y="13" width="6" height="5" fill="#fbbf24" />
          <rect x="9" y="14" width="3" height="3" fill="#fef08a" />
        </>
      )}

      {kind === 'phoenix_aegis' && (
        <>
          <rect x="2" y="6" width="6" height="5" fill="#ea580c" />
          <rect x="16" y="6" width="6" height="5" fill="#ea580c" />
          <rect x="3" y="8" width="5" height="4" fill="#f97316" />
          <rect x="16" y="8" width="5" height="4" fill="#f97316" />
          <rect x="8" y="4" width="8" height="13" fill="#f59e0b" />
          <rect x="9" y="6" width="6" height="9" fill="#fde047" />
          <rect x="11" y="8" width="2" height="5" fill="#ffffff" />
          <rect x="10" y="17" width="4" height="4" fill="#dc2626" />
        </>
      )}
    </svg>
  )
}

export function RelicSlotIcon({
  slotId,
  size = 28,
}: {
  slotId: RelicSlotId
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      {slotId === 'wand_focus' && (
        <>
          {/* Varinha diagonal esculpida com empunhadura, anel dourado, haste afunilada e cristal */}
          <rect x="2" y="19" width="4" height="3" fill="#26140c" />
          <rect x="3" y="18" width="4" height="3" fill="#5c3723" />
          <rect x="5" y="16" width="4" height="3" fill="#78350f" />
          <rect x="7" y="14" width="3" height="3" fill="#f59e0b" />
          <rect x="8" y="14" width="2" height="2" fill="#fef08a" />
          <rect x="9" y="12" width="3" height="2" fill="#92400e" />
          <rect x="11" y="10" width="3" height="2" fill="#b45309" />
          <rect x="13" y="8" width="2" height="2" fill="#d97706" />
          <rect x="15" y="6" width="2" height="2" fill="#f59e0b" />
          <rect x="17" y="4" width="3" height="3" fill="#38bdf8" />
          <rect x="18" y="5" width="1" height="1" fill="#ffffff" />
          <rect x="15" y="2" width="2" height="2" fill="#fde047" />
          <rect x="20" y="7" width="2" height="2" fill="#7dd3fc" />
        </>
      )}

      {slotId === 'house_cloak' && (
        <>
          {/* Manto encantado com ombreira dourada */}
          <rect x="8" y="3" width="8" height="3" fill="#fbbf24" />
          <rect x="6" y="6" width="12" height="5" fill="#1d4ed8" />
          <rect x="5" y="11" width="14" height="9" fill="#1e3a8a" />
          <rect x="7" y="11" width="10" height="8" fill="#2563eb" />
          <rect x="11" y="6" width="2" height="14" fill="#0f172a" />
          <rect x="9" y="5" width="6" height="2" fill="#fde68a" />
          <rect x="6" y="19" width="12" height="2" fill="#f59e0b" />
        </>
      )}

      {slotId === 'runic_ring' && (
        <>
          {/* Anel rúnico de ouro com gema central */}
          <rect x="7" y="8" width="10" height="11" fill="#d97706" />
          <rect x="5" y="10" width="14" height="7" fill="#f59e0b" />
          <rect x="8" y="11" width="8" height="5" fill="#0f172a" />
          <rect x="9" y="4" width="6" height="5" fill="#a855f7" />
          <rect x="10" y="5" width="4" height="3" fill="#e9d5ff" />
          <rect x="11" y="5" width="2" height="2" fill="#ffffff" />
        </>
      )}

      {slotId === 'astral_amulet' && (
        <>
          {/* Corrente + medalhão astral */}
          <rect x="8" y="3" width="8" height="2" fill="#fbbf24" />
          <rect x="7" y="5" width="2" height="4" fill="#d97706" />
          <rect x="15" y="5" width="2" height="4" fill="#d97706" />
          <rect x="7" y="9" width="10" height="10" fill="#f59e0b" />
          <rect x="8" y="10" width="8" height="8" fill="#0f172a" />
          <rect x="9" y="11" width="6" height="6" fill="#10b981" />
          <rect x="10" y="12" width="4" height="4" fill="#6ee7b7" />
          <rect x="11" y="12" width="2" height="2" fill="#ffffff" />
          <rect x="10" y="19" width="4" height="2" fill="#fbbf24" />
        </>
      )}
    </svg>
  )
}

export function FacetedGemIcon({
  type,
  tier = 1,
  size = 20,
}: {
  type: GemType
  tier?: number
  size?: number
}) {
  const colors: Record<GemType, { dark: string; main: string; light: string; shine: string }> = {
    ruby: { dark: '#991b1b', main: '#ef4444', light: '#f87171', shine: '#fee2e2' },
    sapphire: { dark: '#0369a1', main: '#38bdf8', light: '#7dd3fc', shine: '#f0f9ff' },
    topaz: { dark: '#b45309', main: '#f59e0b', light: '#fbbf24', shine: '#fef9c3' },
    emerald: { dark: '#065f46', main: '#10b981', light: '#34d399', shine: '#ecfdf5' },
  }
  const c = colors[type]

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      {/* Brilho externo para gemas Nv. 3+ */}
      {tier >= 3 && (
        <>
          <rect x="7" y="0" width="2" height="1" fill="#fde047" />
          <rect x="0" y="7" width="1" height="2" fill="#fde047" />
          <rect x="15" y="7" width="1" height="2" fill="#fde047" />
        </>
      )}
      {/* Contorno octogonal/diamante */}
      <rect x="5" y="2" width="6" height="1" fill={c.dark} />
      <rect x="3" y="3" width="10" height="2" fill={c.dark} />
      <rect x="2" y="5" width="12" height="5" fill={c.dark} />
      <rect x="4" y="10" width="8" height="2" fill={c.dark} />
      <rect x="6" y="12" width="4" height="2" fill={c.dark} />
      <rect x="7" y="14" width="2" height="1" fill={c.dark} />

      {/* Corpo principal */}
      <rect x="5" y="3" width="6" height="2" fill={c.main} />
      <rect x="3" y="5" width="10" height="5" fill={c.main} />
      <rect x="5" y="10" width="6" height="2" fill={c.main} />
      <rect x="7" y="12" width="2" height="2" fill={c.main} />

      {/* Facetas claras */}
      <rect x="5" y="4" width="5" height="3" fill={c.light} />
      <rect x="4" y="5" width="3" height="4" fill={c.light} />
      {/* Brilho interno especular */}
      <rect x="5" y="5" width="2" height="2" fill={c.shine} />
      <rect x="6" y="5" width="1" height="1" fill="#ffffff" />
    </svg>
  )
}

export function PatronosPixelIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      {/* Aura astral azul-prateada */}
      <rect x="4" y="1" width="8" height="14" fill="#0284c7" opacity="0.3" />
      <rect x="2" y="3" width="12" height="10" fill="#38bdf8" opacity="0.22" />
      {/* Galhada luminosa de Cervo Patrono */}
      <rect x="3" y="1" width="1" height="3" fill="#e0f2fe" />
      <rect x="4" y="3" width="2" height="2" fill="#bae6fd" />
      <rect x="5" y="2" width="1" height="2" fill="#ffffff" />
      <rect x="12" y="1" width="1" height="3" fill="#e0f2fe" />
      <rect x="10" y="3" width="2" height="2" fill="#bae6fd" />
      <rect x="10" y="2" width="1" height="2" fill="#ffffff" />
      {/* Cabeça e pescoço prateado do Patrono */}
      <rect x="6" y="5" width="4" height="4" fill="#7dd3fc" />
      <rect x="5" y="6" width="6" height="3" fill="#bae6fd" />
      <rect x="7" y="6" width="2" height="3" fill="#ffffff" />
      <rect x="6" y="9" width="4" height="3" fill="#38bdf8" />
      <rect x="7" y="10" width="2" height="4" fill="#e0f2fe" />
      {/* Olhos luminosos */}
      <rect x="6" y="7" width="1" height="1" fill="#0369a1" />
      <rect x="9" y="7" width="1" height="1" fill="#0369a1" />
    </svg>
  )
}

export function AttributePixelIcon({
  attr,
  size = 28,
}: {
  attr: AttributeKey
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      {attr === 'hp' && (
        <>
          {/* Coração cristalino carmesim com borda dourada */}
          <rect x="4" y="4" width="6" height="2" fill="#f59e0b" />
          <rect x="14" y="4" width="6" height="2" fill="#f59e0b" />
          <rect x="2" y="6" width="20" height="6" fill="#b45309" />
          <rect x="4" y="12" width="16" height="4" fill="#b45309" />
          <rect x="7" y="16" width="10" height="3" fill="#b45309" />
          <rect x="10" y="19" width="4" height="2" fill="#f59e0b" />
          <rect x="4" y="6" width="6" height="5" fill="#dc2626" />
          <rect x="14" y="6" width="6" height="5" fill="#dc2626" />
          <rect x="6" y="8" width="12" height="7" fill="#ef4444" />
          <rect x="8" y="15" width="8" height="3" fill="#dc2626" />
          <rect x="5" y="7" width="3" height="3" fill="#fca5a5" />
          <rect x="6" y="7" width="2" height="2" fill="#ffffff" />
        </>
      )}

      {attr === 'attack' && (
        <>
          {/* Espada/Varinha arcana em chamas âmbar-douradas */}
          <rect x="14" y="2" width="7" height="7" fill="#ea580c" opacity="0.55" />
          <rect x="16" y="3" width="5" height="5" fill="#f59e0b" />
          <rect x="17" y="4" width="3" height="3" fill="#fef08a" />
          <rect x="14" y="7" width="3" height="3" fill="#fbbf24" />
          <rect x="12" y="9" width="3" height="3" fill="#f59e0b" />
          <rect x="10" y="11" width="3" height="3" fill="#d97706" />
          <rect x="8" y="13" width="3" height="3" fill="#b45309" />
          <rect x="5" y="14" width="6" height="2" fill="#fde047" />
          <rect x="7" y="16" width="2" height="5" fill="#fde047" />
          <rect x="4" y="17" width="3" height="3" fill="#78350f" />
          <rect x="3" y="19" width="3" height="3" fill="#f59e0b" />
        </>
      )}

      {attr === 'defense' && (
        <>
          {/* Escudo rúnico de aço e ouro */}
          <rect x="4" y="3" width="16" height="3" fill="#f59e0b" />
          <rect x="4" y="6" width="16" height="8" fill="#b45309" />
          <rect x="6" y="14" width="12" height="4" fill="#b45309" />
          <rect x="9" y="18" width="6" height="3" fill="#f59e0b" />
          <rect x="6" y="5" width="12" height="9" fill="#334155" />
          <rect x="8" y="14" width="8" height="4" fill="#1e293b" />
          <rect x="6" y="5" width="6" height="9" fill="#64748b" />
          {/* Runa central dourada */}
          <rect x="11" y="7" width="2" height="9" fill="#fde047" />
          <rect x="8" y="10" width="8" height="2" fill="#fde047" />
          <rect x="11" y="10" width="2" height="2" fill="#ffffff" />
        </>
      )}

      {attr === 'magic' && (
        <>
          {/* Orbe/gota de mana azul-safira luminosa */}
          <rect x="10" y="2" width="4" height="3" fill="#7dd3fc" />
          <rect x="8" y="5" width="8" height="4" fill="#38bdf8" />
          <rect x="5" y="9" width="14" height="8" fill="#0284c7" />
          <rect x="7" y="17" width="10" height="3" fill="#0369a1" />
          <rect x="9" y="20" width="6" height="2" fill="#075985" />
          <rect x="7" y="10" width="10" height="6" fill="#38bdf8" />
          <rect x="8" y="9" width="4" height="4" fill="#bae6fd" />
          <rect x="9" y="10" width="2" height="2" fill="#ffffff" />
        </>
      )}

      {attr === 'critDamage' && (
        <>
          {/* Raio/estrela de impacto violeta-carmesim */}
          <rect x="11" y="2" width="3" height="5" fill="#f43f5e" />
          <rect x="9" y="7" width="7" height="4" fill="#a855f7" />
          <rect x="3" y="10" width="18" height="4" fill="#c084fc" />
          <rect x="7" y="14" width="10" height="4" fill="#a855f7" />
          <rect x="10" y="18" width="4" height="4" fill="#f43f5e" />
          <rect x="10" y="9" width="4" height="6" fill="#f5d0fe" />
          <rect x="11" y="11" width="2" height="2" fill="#ffffff" />
        </>
      )}

      {attr === 'goldGain' && (
        <>
          {/* Pilha de galeões/moedas douradas brilhantes */}
          <rect x="4" y="15" width="11" height="5" fill="#b45309" />
          <rect x="5" y="15" width="9" height="3" fill="#f59e0b" />
          <rect x="6" y="15" width="4" height="2" fill="#fde047" />
          <rect x="9" y="10" width="11" height="5" fill="#b45309" />
          <rect x="10" y="10" width="9" height="3" fill="#fbbf24" />
          <rect x="11" y="10" width="4" height="2" fill="#fef08a" />
          <rect x="6" y="5" width="11" height="5" fill="#d97706" />
          <rect x="7" y="5" width="9" height="3" fill="#fde047" />
          <rect x="9" y="6" width="3" height="1" fill="#ffffff" />
          <rect x="18" y="3" width="2" height="2" fill="#fef08a" />
          <rect x="3" y="8" width="2" height="2" fill="#fef08a" />
        </>
      )}
    </svg>
  )
}


export function IconPowerBag({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      {/* Contorno escuro harmonizado */}
      <rect x="7" y="2" width="10" height="3" fill="#1e1526" />
      <rect x="5" y="6" width="14" height="15" fill="#1e1526" />
      <rect x="4" y="8" width="16" height="11" fill="#1e1526" />
      {/* Boca da bolsa & cordão dourado */}
      <rect x="8" y="3" width="8" height="2" fill="#92400e" />
      <rect x="7" y="5" width="10" height="2" fill="#f59e0b" />
      <rect x="9" y="5" width="6" height="1" fill="#fef08a" />
      {/* Corpo de couro arcano */}
      <rect x="5" y="8" width="14" height="11" fill="#5c2d1e" />
      <rect x="6" y="7" width="12" height="12" fill="#7c3a24" />
      <rect x="6" y="16" width="12" height="3" fill="#431c14" />
      {/* Brasão dourado & gema brilhante */}
      <rect x="8" y="9" width="8" height="8" fill="#b45309" />
      <rect x="9" y="10" width="6" height="6" fill="#fbbf24" />
      <rect x="10" y="11" width="4" height="4" fill="#38bdf8" />
      <rect x="11" y="11" width="2" height="2" fill="#e0f2fe" />
      <rect x="10" y="9" width="4" height="1" fill="#fef08a" />
    </svg>
  )
}

export function IconWizardStats({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      {/* Aura sutil de vitalidade/força */}
      <rect x="3" y="5" width="2" height="2" fill="#fbbf24" />
      <rect x="19" y="7" width="2" height="2" fill="#38bdf8" />
      <rect x="17" y="3" width="2" height="2" fill="#fef08a" />
      {/* Chapéu de bruxo ornamentado */}
      <rect x="11" y="2" width="4" height="2" fill="#1e1b4b" />
      <rect x="9" y="4" width="6" height="3" fill="#1e1b4b" />
      <rect x="8" y="7" width="8" height="4" fill="#312e81" />
      <rect x="6" y="11" width="12" height="4" fill="#4338ca" />
      <rect x="9" y="6" width="3" height="6" fill="#6366f1" />
      {/* Faixa dourada & fivela */}
      <rect x="6" y="14" width="12" height="2" fill="#d97706" />
      <rect x="10" y="13" width="4" height="4" fill="#fbbf24" />
      <rect x="11" y="14" width="2" height="2" fill="#fef08a" />
      {/* Aba larga */}
      <rect x="2" y="16" width="20" height="3" fill="#1e1b4b" />
      <rect x="3" y="16" width="18" height="2" fill="#3730a3" />
      <rect x="4" y="16" width="16" height="1" fill="#6366f1" />
      <rect x="5" y="19" width="14" height="2" fill="#0f172a" />
    </svg>
  )
}

const WAND_CORE_ICON_COLORS: Record<string, { main: string; bright: string; glow: string }> = {
  phoenix_feather: { main: '#f59e0b', bright: '#fef08a', glow: '#fbbf24' },
  dragon_heartstring: { main: '#ef4444', bright: '#fecaca', glow: '#f87171' },
  unicorn_hair: { main: '#38bdf8', bright: '#e0f2fe', glow: '#7dd3fc' },
  thestral_hair: { main: '#a855f7', bright: '#f3e8ff', glow: '#c084fc' },
  veela_hair: { main: '#f472b6', bright: '#fce7f3', glow: '#f9a8d4' },
}

const WAND_WOOD_ICON_PALETTES: Record<string, { grip: string; shaft: string; hi: string; ring: string }> = {
  holly: { grip: '#3b2316', shaft: '#6b3e26', hi: '#9e6240', ring: '#d97706' },
  elder: { grip: '#64748b', shaft: '#94a3b8', hi: '#e2e8f0', ring: '#f8fafc' },
  yew: { grip: '#94a3b8', shaft: '#e2e8f0', hi: '#ffffff', ring: '#cbd5e1' },
  hawthorn: { grip: '#451a14', shaft: '#7c2d22', hi: '#b45345', ring: '#d97706' },
  vine: { grip: '#854d0e', shaft: '#ca8a04', hi: '#fde047', ring: '#22c55e' },
  ebony: { grip: '#cbd5e1', shaft: '#1e293b', hi: '#475569', ring: '#f8fafc' },
  english_oak: { grip: '#3b2012', shaft: '#b45309', hi: '#f59e0b', ring: '#fbbf24' },
  willow: { grip: '#8c7254', shaft: '#d6c29d', hi: '#f5ebd6', ring: '#e2e8f0' },
}

export function IconWandDynamic({
  woodId = 'holly',
  coreId = 'phoenix_feather',
  wandOfWandsEquipped = false,
  size = 24,
}: {
  woodId?: string
  coreId?: string
  wandOfWandsEquipped?: boolean
  size?: number
}) {
  if (wandOfWandsEquipped) {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
        {/* Micro-faíscas esmeralda e ouro ao redor da silhueta esguia */}
        <rect x="20" y="3" width="1" height="2" fill="#6ee7b7" />
        <rect x="24" y="7" width="2" height="1" fill="#fef08a" />
        <rect x="13" y="8" width="1" height="1" fill="#34d399" />
        <rect x="19" y="15" width="1" height="1" fill="#fde047" />
        {/* Pomo dourado alargado (base esquerda) */}
        <rect x="2" y="22" width="4" height="4" fill="#451a03" />
        <rect x="3" y="23" width="3" height="2" fill="#f59e0b" />
        <rect x="3" y="23" width="2" height="1" fill="#fef08a" />
        {/* Cabo estriado verde-esmeralda + luva de ouro antigo */}
        <rect x="6" y="19" width="3" height="3" fill="#081f15" />
        <rect x="6" y="19" width="2" height="2" fill="#10432c" />
        <rect x="8" y="17" width="3" height="3" fill="#d97706" />
        <rect x="9" y="17" width="2" height="1" fill="#fef08a" />
        {/* Haste esguia afunilada com nós esmeralda e anéis dourados */}
        <rect x="11" y="14" width="3" height="3" fill="#0a291b" />
        <rect x="11" y="14" width="2" height="2" fill="#176342" />
        <rect x="13" y="13" width="2" height="2" fill="#f59e0b" />
        <rect x="15" y="11" width="2" height="2" fill="#176342" />
        <rect x="16" y="10" width="2" height="2" fill="#f59e0b" />
        <rect x="18" y="8" width="2" height="2" fill="#34d399" />
        <rect x="20" y="7" width="1" height="1" fill="#f59e0b" />
        {/* Ponta fina (1px) com centelha #fef08a */}
        <rect x="21" y="5" width="2" height="2" fill="#34d399" />
        <rect x="22" y="5" width="1" height="1" fill="#fef08a" />
      </svg>
    )
  }

  const c = WAND_CORE_ICON_COLORS[coreId] ?? WAND_CORE_ICON_COLORS.phoenix_feather
  const w = WAND_WOOD_ICON_PALETTES[woodId] ?? WAND_WOOD_ICON_PALETTES.holly
  const isCurved = woodId === 'hawthorn'
  const isElder = woodId === 'elder'
  const isYew = woodId === 'yew'

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      {/* Brilho fino na ponta da varinha na cor do núcleo */}
      <rect x="16" y="2" width="1" height="2" fill={c.glow} />
      <rect x="20" y="6" width="2" height="1" fill={c.glow} />
      <rect x="17" y="4" width="3" height="3" fill={c.main} />
      <rect x="18" y="5" width="1" height="1" fill="#ffffff" />

      {/* Empunhadura esculpida (canto inferior esquerdo) */}
      <rect x="3" y="18" width="4" height="3" fill="#120c14" />
      <rect x="4" y="18" width="3" height="2" fill={w.grip} />
      {isYew && <rect x="2" y="20" width="2" height="2" fill={w.hi} />}
      <rect x="6" y="15" width="3" height="3" fill="#120c14" />
      <rect x="6" y="16" width="3" height="2" fill={w.grip} />
      {/* Anel / colar da guarda */}
      <rect x="8" y="13" width="3" height="3" fill={w.ring} />

      {/* Haste afunilando em diagonal (respeitando curvatura do Espinheiro ou nós do Sabugueiro) */}
      <rect x="10" y={isCurved ? 10 : 11} width="3" height="2" fill={w.shaft} />
      <rect x="12" y={isCurved ? 8 : 9} width="2" height="2" fill={w.shaft} />
      <rect x="14" y={isCurved ? 7 : 7} width="2" height="2" fill={w.hi} />
      <rect x="16" y="6" width="1" height="1" fill={w.hi} />
      {isElder && (
        <>
          <rect x="10" y="10" width="2" height="3" fill={w.hi} />
          <rect x="14" y="6" width="2" height="3" fill={w.hi} />
        </>
      )}
      {woodId === 'ebony' && (
        <rect x="12" y="9" width="1" height="1" fill="#f8fafc" />
      )}
    </svg>
  )
}

export function IconGrimoire({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      <rect x="4" y="3" width="16" height="18" fill="#171124" />
      {/* Lombada & capa em couro púrpura-real */}
      <rect x="5" y="4" width="3" height="16" fill="#4c1d95" />
      <rect x="8" y="4" width="11" height="15" fill="#6d28d9" />
      <rect x="9" y="5" width="9" height="13" fill="#5b21b6" />
      {/* Páginas na base */}
      <rect x="7" y="19" width="12" height="2" fill="#fef3c7" />
      <rect x="8" y="20" width="10" height="1" fill="#d6c29d" />
      {/* Cantoneiras de ouro */}
      <rect x="8" y="4" width="3" height="2" fill="#f59e0b" />
      <rect x="16" y="4" width="3" height="2" fill="#f59e0b" />
      <rect x="8" y="17" width="3" height="2" fill="#f59e0b" />
      <rect x="16" y="17" width="3" height="2" fill="#f59e0b" />
      {/* Runa luminosa na capa */}
      <rect x="12" y="7" width="2" height="9" fill="#38bdf8" />
      <rect x="10" y="9" width="6" height="2" fill="#7dd3fc" />
      <rect x="11" y="13" width="4" height="2" fill="#38bdf8" />
      <rect x="12" y="9" width="2" height="2" fill="#ffffff" />
    </svg>
  )
}

export function IconCastleMap({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      {/* Pergaminho cartográfico */}
      <rect x="3" y="4" width="18" height="16" fill="#2c1a0e" />
      <rect x="4" y="5" width="16" height="14" fill="#e7dac1" />
      <rect x="4" y="5" width="16" height="2" fill="#f5ebd6" />
      <rect x="4" y="17" width="16" height="2" fill="#c7b28b" />
      {/* Dobras & trilhas sépia */}
      <rect x="9" y="5" width="1" height="14" fill="#b49a6d" />
      <rect x="15" y="5" width="1" height="14" fill="#b49a6d" />
      <rect x="6" y="10" width="3" height="1" fill="#784824" />
      <rect x="10" y="11" width="3" height="1" fill="#784824" />
      <rect x="12" y="8" width="2" height="2" fill="#b91c1c" />
      {/* Mini bússola de latão no canto inferior direito */}
      <rect x="14" y="13" width="7" height="7" fill="#451a03" />
      <rect x="15" y="14" width="5" height="5" fill="#f59e0b" />
      <rect x="16" y="15" width="3" height="3" fill="#1e293b" />
      <rect x="17" y="15" width="1" height="2" fill="#ef4444" />
      <rect x="17" y="17" width="1" height="1" fill="#fef08a" />
    </svg>
  )
}

export function IconQuestsScroll({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      {/* Rolos superior/inferior */}
      <rect x="4" y="3" width="16" height="3" fill="#451a03" />
      <rect x="5" y="4" width="14" height="2" fill="#d97706" />
      <rect x="4" y="18" width="16" height="3" fill="#451a03" />
      <rect x="5" y="18" width="14" height="2" fill="#b45309" />
      {/* Corpo do pergaminho */}
      <rect x="5" y="6" width="14" height="12" fill="#3a2514" />
      <rect x="6" y="6" width="12" height="12" fill="#efe4cc" />
      <rect x="8" y="8" width="8" height="1" fill="#8c6239" />
      <rect x="8" y="10" width="6" height="1" fill="#8c6239" />
      {/* Selo de cera rubi + exclamação dourada */}
      <rect x="10" y="11" width="6" height="6" fill="#7f1d1d" />
      <rect x="11" y="12" width="4" height="4" fill="#dc2626" />
      <rect x="12" y="12" width="2" height="2" fill="#fef08a" />
      <rect x="12" y="15" width="2" height="1" fill="#fef08a" />
    </svg>
  )
}

export function IconSaveQuill({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      {/* Tinteiro de cristal arcano */}
      <rect x="6" y="14" width="9" height="7" fill="#0f172a" />
      <rect x="7" y="15" width="7" height="5" fill="#0284c7" />
      <rect x="8" y="16" width="3" height="3" fill="#38bdf8" />
      <rect x="8" y="12" width="5" height="3" fill="#94a3b8" />
      <rect x="9" y="13" width="3" height="1" fill="#f8fafc" />
      {/* Pena dourada */}
      <rect x="15" y="3" width="5" height="4" fill="#fef08a" />
      <rect x="13" y="6" width="5" height="4" fill="#fbbf24" />
      <rect x="11" y="9" width="4" height="4" fill="#f59e0b" />
      <rect x="10" y="12" width="2" height="3" fill="#d97706" />
      <rect x="16" y="4" width="2" height="2" fill="#ffffff" />
    </svg>
  )
}

export function IconShortcutsKey({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      <rect x="3" y="4" width="18" height="17" fill="#0f172a" />
      <rect x="4" y="5" width="16" height="14" fill="#334155" />
      <rect x="5" y="6" width="14" height="11" fill="#1e293b" />
      <rect x="5" y="5" width="14" height="1" fill="#94a3b8" />
      {/* Runa 'H' iluminada em ouro */}
      <rect x="8" y="8" width="2" height="7" fill="#fbbf24" />
      <rect x="14" y="8" width="2" height="7" fill="#fbbf24" />
      <rect x="10" y="11" width="4" height="2" fill="#fef08a" />
    </svg>
  )
}

export function IconAudioToggle({ muted, size = 20 }: { muted: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      {/* Alto-falante */}
      <rect x="3" y="9" width="4" height="6" fill="#94a3b8" />
      <rect x="7" y="7" width="3" height="10" fill="#cbd5e1" />
      <rect x="10" y="5" width="3" height="14" fill="#e2e8f0" />
      {muted ? (
        <>
          <rect x="15" y="8" width="2" height="2" fill="#ef4444" />
          <rect x="17" y="10" width="2" height="4" fill="#ef4444" />
          <rect x="19" y="8" width="2" height="2" fill="#ef4444" />
          <rect x="15" y="14" width="2" height="2" fill="#ef4444" />
          <rect x="19" y="14" width="2" height="2" fill="#ef4444" />
        </>
      ) : (
        <>
          <rect x="15" y="9" width="2" height="6" fill="#38bdf8" />
          <rect x="18" y="7" width="2" height="10" fill="#7dd3fc" />
          <rect x="21" y="9" width="1" height="6" fill="#e0f2fe" />
        </>
      )}
    </svg>
  )
}

export function IconDayPhaseSunMoon({ phase, size = 18 }: { phase: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      {phase === 'night' ? (
        <>
          {/* Lua crescente prateada + estrelas */}
          <rect x="9" y="4" width="6" height="2" fill="#e2e8f0" />
          <rect x="7" y="6" width="5" height="3" fill="#e2e8f0" />
          <rect x="6" y="9" width="4" height="6" fill="#cbd5e1" />
          <rect x="7" y="15" width="5" height="3" fill="#cbd5e1" />
          <rect x="9" y="18" width="6" height="2" fill="#94a3b8" />
          <rect x="16" y="5" width="2" height="2" fill="#fef08a" />
          <rect x="19" y="10" width="2" height="2" fill="#7dd3fc" />
          <rect x="16" y="15" width="2" height="2" fill="#fef08a" />
        </>
      ) : phase === 'dusk' || phase === 'dawn' ? (
        <>
          {/* Sol alaranjado de alvorada/entardecer */}
          <rect x="11" y="3" width="2" height="3" fill="#fb923c" />
          <rect x="6" y="6" width="2" height="2" fill="#f97316" />
          <rect x="16" y="6" width="2" height="2" fill="#f97316" />
          <rect x="7" y="9" width="10" height="7" fill="#f97316" />
          <rect x="9" y="8" width="6" height="8" fill="#fbbf24" />
          <rect x="10" y="10" width="4" height="4" fill="#fef08a" />
          <rect x="3" y="16" width="18" height="2" fill="#ea580c" />
          <rect x="5" y="19" width="14" height="2" fill="#9a3412" />
        </>
      ) : (
        <>
          {/* Sol dourado radiante do dia */}
          <rect x="11" y="2" width="2" height="3" fill="#fde047" />
          <rect x="11" y="19" width="2" height="3" fill="#f59e0b" />
          <rect x="2" y="11" width="3" height="2" fill="#fde047" />
          <rect x="19" y="11" width="3" height="2" fill="#f59e0b" />
          <rect x="5" y="5" width="2" height="2" fill="#fbbf24" />
          <rect x="17" y="5" width="2" height="2" fill="#fbbf24" />
          <rect x="5" y="17" width="2" height="2" fill="#f59e0b" />
          <rect x="17" y="17" width="2" height="2" fill="#f59e0b" />
          <rect x="7" y="7" width="10" height="10" fill="#f59e0b" />
          <rect x="8" y="8" width="8" height="8" fill="#fbbf24" />
          <rect x="9" y="9" width="5" height="5" fill="#fef08a" />
          <rect x="10" y="10" width="2" height="2" fill="#ffffff" />
        </>
      )}
    </svg>
  )
}

export function IconQuestHourglass({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      <rect x="5" y="2" width="14" height="3" fill="#78350f" />
      <rect x="6" y="3" width="12" height="1" fill="#fbbf24" />
      <rect x="5" y="19" width="14" height="3" fill="#78350f" />
      <rect x="6" y="20" width="12" height="1" fill="#fbbf24" />
      <rect x="7" y="5" width="10" height="4" fill="#1e293b" />
      <rect x="8" y="6" width="8" height="3" fill="#38bdf8" />
      <rect x="9" y="9" width="6" height="2" fill="#0f172a" />
      <rect x="10" y="11" width="4" height="2" fill="#fde047" />
      <rect x="9" y="13" width="6" height="2" fill="#0f172a" />
      <rect x="7" y="15" width="10" height="4" fill="#1e293b" />
      <rect x="8" y="16" width="8" height="3" fill="#f59e0b" />
      <rect x="10" y="15" width="4" height="2" fill="#fef08a" />
    </svg>
  )
}

export function IconQuestQuillScroll({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      <rect x="3" y="4" width="14" height="17" fill="#451a03" />
      <rect x="4" y="5" width="12" height="15" fill="#fef3c7" />
      <rect x="6" y="8" width="8" height="1" fill="#92400e" />
      <rect x="6" y="11" width="7" height="1" fill="#92400e" />
      <rect x="6" y="14" width="6" height="1" fill="#92400e" />
      <rect x="14" y="3" width="7" height="3" fill="#38bdf8" />
      <rect x="13" y="6" width="6" height="3" fill="#0ea5e9" />
      <rect x="12" y="9" width="4" height="3" fill="#fbbf24" />
      <rect x="11" y="12" width="2" height="3" fill="#fef08a" />
    </svg>
  )
}

export function IconQuestSwordShield({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      <rect x="5" y="4" width="12" height="11" fill="#1e293b" />
      <rect x="6" y="5" width="10" height="9" fill="#b45309" />
      <rect x="7" y="6" width="8" height="7" fill="#334155" />
      <rect x="7" y="15" width="8" height="3" fill="#1e293b" />
      <rect x="9" y="18" width="4" height="2" fill="#fbbf24" />
      <rect x="10" y="7" width="2" height="6" fill="#fef08a" />
      <rect x="8" y="9" width="6" height="2" fill="#fbbf24" />
      <rect x="16" y="3" width="3" height="10" fill="#e2e8f0" />
      <rect x="15" y="13" width="5" height="2" fill="#f59e0b" />
      <rect x="17" y="15" width="2" height="4" fill="#78350f" />
    </svg>
  )
}

export function IconQuestRunicKey({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="pixel-hud-icon">
      <rect x="4" y="6" width="8" height="8" fill="#581c87" />
      <rect x="5" y="7" width="6" height="6" fill="#a855f7" />
      <rect x="7" y="9" width="2" height="2" fill="#fef08a" />
      <rect x="12" y="9" width="9" height="3" fill="#fbbf24" />
      <rect x="16" y="12" width="2" height="4" fill="#d97706" />
      <rect x="19" y="12" width="2" height="3" fill="#d97706" />
      <rect x="13" y="9" width="7" height="1" fill="#fef08a" />
    </svg>
  )
}
