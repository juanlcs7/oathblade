import type { AcademyHouseId } from '../../core/character/HouseSystem'
import type { SpellId } from '../../core/combat/Spells'

export function HouseCrestIcon({
  houseId,
  size = 28,
}: {
  houseId: AcademyHouseId
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      {/* Moldura de escudo */}
      <rect x="2" y="1" width="12" height="10" fill="#0f172a" />
      <rect x="3" y="11" width="10" height="2" fill="#0f172a" />
      <rect x="5" y="13" width="6" height="1" fill="#0f172a" />
      <rect x="7" y="14" width="2" height="1" fill="#0f172a" />

      {houseId === 'ignisval' && (
        <>
          <rect x="3" y="2" width="10" height="8" fill="#b91c1c" />
          <rect x="4" y="10" width="8" height="2" fill="#991b1b" />
          <rect x="6" y="12" width="4" height="1" fill="#991b1b" />
          {/* Leão Solar dourado */}
          <rect x="5" y="3" width="6" height="2" fill="#f59e0b" />
          <rect x="4" y="5" width="8" height="3" fill="#fbbf24" />
          <rect x="6" y="5" width="1" height="1" fill="#7f1d1d" />
          <rect x="9" y="5" width="1" height="1" fill="#7f1d1d" />
          <rect x="6" y="8" width="4" height="3" fill="#f59e0b" />
          <rect x="7" y="11" width="2" height="1" fill="#fde68a" />
        </>
      )}

      {houseId === 'aethelgard' && (
        <>
          <rect x="3" y="2" width="10" height="8" fill="#1d4ed8" />
          <rect x="4" y="10" width="8" height="2" fill="#1e3a8a" />
          <rect x="6" y="12" width="4" height="1" fill="#1e3a8a" />
          {/* Águia Astral prateada */}
          <rect x="7" y="3" width="2" height="2" fill="#f8fafc" />
          <rect x="4" y="5" width="8" height="2" fill="#cbd5e1" />
          <rect x="5" y="7" width="6" height="2" fill="#94a3b8" />
          <rect x="7" y="9" width="2" height="3" fill="#e2e8f0" />
          <rect x="7" y="4" width="2" height="1" fill="#38bdf8" />
        </>
      )}

      {houseId === 'viperion' && (
        <>
          <rect x="3" y="2" width="10" height="8" fill="#047857" />
          <rect x="4" y="10" width="8" height="2" fill="#065f46" />
          <rect x="6" y="12" width="4" height="1" fill="#065f46" />
          {/* Serpente Esmeralda/Prata */}
          <rect x="6" y="3" width="5" height="2" fill="#cbd5e1" />
          <rect x="5" y="5" width="2" height="2" fill="#94a3b8" />
          <rect x="6" y="7" width="4" height="2" fill="#e2e8f0" />
          <rect x="8" y="9" width="2" height="2" fill="#cbd5e1" />
          <rect x="6" y="11" width="3" height="1" fill="#94a3b8" />
          <rect x="9" y="3" width="1" height="1" fill="#34d399" />
        </>
      )}

      {houseId === 'terravale' && (
        <>
          <rect x="3" y="2" width="10" height="8" fill="#d97706" />
          <rect x="4" y="10" width="8" height="2" fill="#b45309" />
          <rect x="6" y="12" width="4" height="1" fill="#b45309" />
          {/* Texugo de Âmbar / Grafite */}
          <rect x="5" y="4" width="6" height="6" fill="#27272a" />
          <rect x="6" y="3" width="1" height="2" fill="#18181b" />
          <rect x="9" y="3" width="1" height="2" fill="#18181b" />
          <rect x="7" y="4" width="2" height="5" fill="#f8fafc" />
          <rect x="6" y="6" width="1" height="1" fill="#fbbf24" />
          <rect x="9" y="6" width="1" height="1" fill="#fbbf24" />
          <rect x="7" y="9" width="2" height="2" fill="#3f3f46" />
        </>
      )}
    </svg>
  )
}

export function SpellPixelIcon({
  spellId,
  size = 24,
}: {
  spellId: SpellId
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      {spellId === 'ignis' && (
        <>
          <rect x="7" y="1" width="2" height="3" fill="#ef4444" />
          <rect x="5" y="4" width="6" height="4" fill="#f97316" />
          <rect x="4" y="8" width="8" height="5" fill="#ea580c" />
          <rect x="5" y="13" width="6" height="2" fill="#dc2626" />
          <rect x="6" y="6" width="4" height="5" fill="#fbbf24" />
          <rect x="7" y="9" width="2" height="3" fill="#fef08a" />
        </>
      )}

      {spellId === 'glacius' && (
        <>
          <rect x="7" y="1" width="2" height="14" fill="#38bdf8" />
          <rect x="1" y="7" width="14" height="2" fill="#38bdf8" />
          <rect x="4" y="4" width="8" height="8" fill="#0284c7" />
          <rect x="5" y="5" width="6" height="6" fill="#7dd3fc" />
          <rect x="7" y="7" width="2" height="2" fill="#f0f9ff" />
          <rect x="3" y="3" width="2" height="2" fill="#bae6fd" />
          <rect x="11" y="3" width="2" height="2" fill="#bae6fd" />
          <rect x="3" y="11" width="2" height="2" fill="#bae6fd" />
          <rect x="11" y="11" width="2" height="2" fill="#bae6fd" />
        </>
      )}

      {spellId === 'fulmen' && (
        <>
          <rect x="8" y="1" width="4" height="3" fill="#facc15" />
          <rect x="6" y="4" width="4" height="3" fill="#fde047" />
          <rect x="4" y="7" width="8" height="2" fill="#fef08a" />
          <rect x="7" y="9" width="4" height="3" fill="#facc15" />
          <rect x="5" y="12" width="4" height="3" fill="#eab308" />
        </>
      )}

      {spellId === 'ventus' && (
        <>
          <rect x="2" y="3" width="10" height="2" fill="#34d399" />
          <rect x="10" y="5" width="3" height="2" fill="#6ee7b7" />
          <rect x="3" y="7" width="11" height="2" fill="#a7f3d0" />
          <rect x="2" y="11" width="8" height="2" fill="#10b981" />
          <rect x="8" y="13" width="3" height="2" fill="#34d399" />
        </>
      )}

      {spellId === 'depulso' && (
        <>
          <rect x="2" y="6" width="3" height="4" fill="#c084fc" />
          <rect x="6" y="4" width="2" height="8" fill="#a855f7" />
          <rect x="9" y="2" width="2" height="12" fill="#d8b4fe" />
          <rect x="12" y="4" width="2" height="8" fill="#f3e8ff" />
        </>
      )}

      {spellId === 'accio' && (
        <>
          <rect x="4" y="2" width="8" height="2" fill="#67e8f9" />
          <rect x="2" y="4" width="2" height="8" fill="#22d3ee" />
          <rect x="12" y="4" width="2" height="8" fill="#22d3ee" />
          <rect x="4" y="12" width="8" height="2" fill="#06b6d4" />
          <rect x="5" y="5" width="6" height="6" fill="#0891b2" />
          <rect x="7" y="7" width="2" height="2" fill="#ecfeff" />
        </>
      )}

      {(spellId === 'aqua' || spellId === 'herbivicus') && (
        <>
          <rect x="6" y="2" width="4" height="12" fill={spellId === 'aqua' ? '#38bdf8' : '#22c55e'} />
          <rect x="4" y="6" width="8" height="6" fill={spellId === 'aqua' ? '#7dd3fc' : '#4ade80'} />
        </>
      )}
    </svg>
  )
}

export type ActionIconKind =
  | 'shield'
  | 'dash'
  | 'astral_beam'
  | 'meteor_shower'
  | 'phoenix_aegis'
  | 'coin'
  | 'rune'

export function ActionPixelIcon({
  kind,
  size = 18,
}: {
  kind: ActionIconKind
  size?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      {kind === 'shield' && (
        <>
          <rect x="3" y="2" width="10" height="7" fill="#38bdf8" />
          <rect x="4" y="9" width="8" height="3" fill="#0284c7" />
          <rect x="6" y="12" width="4" height="2" fill="#0369a1" />
          <rect x="5" y="4" width="6" height="5" fill="#bae6fd" />
          <rect x="7" y="5" width="2" height="5" fill="#f0f9ff" />
        </>
      )}

      {kind === 'dash' && (
        <>
          <rect x="2" y="4" width="7" height="2" fill="#93c5fd" />
          <rect x="5" y="7" width="9" height="2" fill="#38bdf8" />
          <rect x="3" y="10" width="8" height="2" fill="#e0f2fe" />
          <rect x="11" y="5" width="3" height="2" fill="#f8fafc" />
        </>
      )}

      {kind === 'astral_beam' && (
        <>
          <rect x="1" y="6" width="14" height="4" fill="#38bdf8" />
          <rect x="1" y="7" width="14" height="2" fill="#f0f9ff" />
          <rect x="11" y="4" width="4" height="8" fill="#fbbf24" />
        </>
      )}

      {kind === 'meteor_shower' && (
        <>
          <rect x="9" y="2" width="5" height="2" fill="#fde047" />
          <rect x="6" y="4" width="5" height="3" fill="#f97316" />
          <rect x="3" y="7" width="6" height="6" fill="#dc2626" />
          <rect x="4" y="8" width="4" height="4" fill="#fbbf24" />
          <rect x="5" y="9" width="2" height="2" fill="#fef08a" />
        </>
      )}

      {kind === 'phoenix_aegis' && (
        <>
          <rect x="2" y="4" width="4" height="4" fill="#f97316" />
          <rect x="10" y="4" width="4" height="4" fill="#f97316" />
          <rect x="5" y="3" width="6" height="9" fill="#fbbf24" />
          <rect x="6" y="5" width="4" height="5" fill="#fef08a" />
          <rect x="7" y="12" width="2" height="2" fill="#ea580c" />
        </>
      )}

      {kind === 'coin' && (
        <>
          <rect x="4" y="2" width="8" height="12" fill="#d97706" />
          <rect x="3" y="4" width="10" height="8" fill="#f59e0b" />
          <rect x="5" y="4" width="6" height="8" fill="#fbbf24" />
          <rect x="7" y="5" width="2" height="6" fill="#fef08a" />
        </>
      )}

      {kind === 'rune' && (
        <>
          <rect x="6" y="1" width="4" height="14" fill="#0284c7" />
          <rect x="4" y="4" width="8" height="8" fill="#38bdf8" />
          <rect x="6" y="5" width="4" height="6" fill="#bae6fd" />
          <rect x="7" y="6" width="2" height="4" fill="#f0f9ff" />
        </>
      )}
    </svg>
  )
}
