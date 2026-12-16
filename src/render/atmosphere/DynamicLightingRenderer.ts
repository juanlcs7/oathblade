import type { AcademyHouseId } from '../../core/character/HouseSystem'
import { BRUMA_ALTA_LAMPS, BRUMA_ALTA_WALK_IN_BUILDINGS } from '../../core/world/BrumaAltaWorld'
import type { BossEntityState } from '../../core/bosses/BossTypes'
import type { ProjectileEntity } from '../../core/combat/Projectile'
import type { WizardState } from '../../core/entities/Wizard'
import type { MovingStaircaseState } from '../../core/world/MovingStaircaseSystem'
import type { InteractiveProp, RoomId, RoomPortal } from '../../core/world/RoomTypes'
import type { Size } from '../../shared/types'
import type { RoomArchitecturalDecor } from '../castle/CastleLifeSystem'
import {
  getLibraryCandlePositions,
  LIBRARY_FLOATING_BOOKS,
  LIBRARY_LECTERN_CENTER,
} from '../castle/LibraryLayout'
import { COURTYARD_FOUNTAIN_CENTER, COURTYARD_LANTERNS } from '../castle/CourtyardLayout'
import { CHARMS_CABINET_POSITIONS, CHARMS_DESK_CANDLE_POSITIONS } from '../castle/CharmsFurnitureAtlas'
import {
  BLACK_LAKE_BEACON_POS,
  BLACK_LAKE_BOAT_LANTERNS,
  BLACK_LAKE_FISH_GLOW_SPOTS,
} from '../castle/BlackLakeFurnitureAtlas'
import { GREAT_HALL_CANDELABRA_POSITIONS } from '../castle/GreatHallFurnitureAtlas'
import {
  GROUNDS_LUNAR_FLOWER_POSITIONS,
  GROUNDS_MENHIR_CENTER,
  GROUNDS_NORTH_BRAZIERS,
  GROUNDS_PERGOLA_LANTERNS,
} from '../castle/GroundsFurnitureAtlas'
import {
  STAIRCASE_ABYSS_CANDLES,
  STAIRCASE_SCONCE_POSITIONS,
} from '../castle/StaircaseFurnitureAtlas'
import {
  DUELING_CLUB_PILLAR_BRAZIERS,
  DUELING_CLUB_SCONCES,
} from '../castle/DuelingClubFurnitureAtlas'
import {
  POTIONS_APOTHECARY_GLOW_SPOTS,
  POTIONS_PORTAL_BRAZIERS,
  POTIONS_SCONCE_POSITIONS,
} from '../castle/PotionsDungeonFurnitureAtlas'
import { DORMITORY_LIGHT_SPOTS } from '../castle/DormitoriesFurnitureAtlas'

export interface LightSourceDescriptor {
  x: number
  y: number
  radius: number
  color: string
  intensity: number
  flickerSpeed?: number
}

export interface CollectLightSourcesParams {
  roomId: RoomId
  wizard: Pick<WizardState, 'position' | 'facingAngle' | 'wandVisualTheme'>
  props: readonly InteractiveProp[]
  exits: readonly RoomPortal[]
  projectiles: readonly ProjectileEntity[]
  boss: BossEntityState | null
  timeSec: number
  secretChestOpened?: boolean
  secretWallUnlocked?: boolean
  decor?: RoomArchitecturalDecor
  artificialLightBoost?: number
  movingStaircase?: MovingStaircaseState
}

function flickerFactor(timeSec: number, speed: number, seedOffset: number): number {
  return 1 + 0.08 * Math.sin(timeSec * speed + seedOffset)
}

function hexWithAlpha(hex: string, alpha: number): string {
  const clamped = Math.max(0, Math.min(1, alpha))
  const clean = hex.startsWith('#') ? hex.slice(1) : hex
  if (clean.length === 6) {
    const r = Number.parseInt(clean.slice(0, 2), 16)
    const g = Number.parseInt(clean.slice(2, 4), 16)
    const b = Number.parseInt(clean.slice(4, 6), 16)
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return `rgba(${r}, ${g}, ${b}, ${clamped.toFixed(3)})`
    }
  }
  return `rgba(148, 163, 184, ${clamped.toFixed(3)})`
}

export function collectRoomLightSources({
  roomId,
  wizard,
  props,
  exits,
  projectiles,
  boss,
  timeSec,
  secretChestOpened = false,
  secretWallUnlocked = false,
  decor,
  artificialLightBoost = 1,
  movingStaircase,
}: CollectLightSourcesParams): LightSourceDescriptor[] {
  const lights: LightSourceDescriptor[] = []

  // 1. Luz na ponta da varinha do bruxo
  const hasUltimate = wizard.wandVisualTheme.hasUltimateAura
  const wandTipX = wizard.position.x + Math.cos(wizard.facingAngle) * 26
  const wandTipY = wizard.position.y + Math.sin(wizard.facingAngle) * 26
  const wandPulse = flickerFactor(timeSec, hasUltimate ? 4.2 : 2.6, 0)
  lights.push({
    x: wandTipX,
    y: wandTipY,
    radius: (hasUltimate ? 128 : 84) * wandPulse,
    color: wizard.wandVisualTheme.primaryColor,
    intensity: hasUltimate ? 0.24 : 0.16,
    flickerSpeed: hasUltimate ? 4.2 : 2.6,
  })

  // 2. Halos oscilantes dos props interativos
  for (let i = 0; i < props.length; i++) {
    const prop = props[i]
    const cx = prop.bounds.x + prop.bounds.width / 2
    const cy = prop.bounds.y + prop.bounds.height / 2
    switch (prop.kind) {
      case 'fast_travel_hearth': {
        const flicker = flickerFactor(timeSec, 4.6, i * 1.3)
        let hearthColor = Math.sin(timeSec * 2.5 + i) >= 0 ? '#10b981' : '#22d3ee'
        if (roomId === 'dormitory_ignisval') hearthColor = '#f59e0b'
        else if (roomId === 'dormitory_aethelgard') hearthColor = '#38bdf8'
        else if (roomId === 'dormitory_viperion') hearthColor = '#10b981'
        else if (roomId === 'dormitory_terravale') hearthColor = '#fbbf24'
        lights.push({
          x: cx,
          y: cy,
          radius: 112 * flicker,
          color: hearthColor,
          intensity: 0.19,
          flickerSpeed: 4.6,
        })
        break
      }
      case 'secret_trial_altar': {
        const flicker = flickerFactor(timeSec, 3.4, i)
        lights.push({
          x: cx,
          y: cy,
          radius: 96 * flicker,
          color: '#10b981',
          intensity: 0.17,
          flickerSpeed: 3.4,
        })
        break
      }
      case 'secret_chest': {
        if (!secretChestOpened) {
          const flicker = flickerFactor(timeSec, 2.8, i)
          lights.push({
            x: cx,
            y: cy,
            radius: 78 * flicker,
            color: '#fbbf24',
            intensity: 0.16,
            flickerSpeed: 2.8,
          })
        }
        break
      }
      case 'ancient_torch': {
        if (secretWallUnlocked) {
          const flicker = flickerFactor(timeSec, 5.2, i)
          lights.push({
            x: cx,
            y: cy,
            radius: 86 * flicker,
            color: '#f59e0b',
            intensity: 0.17,
            flickerSpeed: 5.2,
          })
        }
        break
      }
      case 'boss_altar': {
        const flicker = flickerFactor(timeSec, 2.6, i)
        lights.push({
          x: cx,
          y: cy,
          radius: 92 * flicker,
          color: '#a855f7',
          intensity: 0.15,
          flickerSpeed: 2.6,
        })
        break
      }
      case 'garden_lantern': {
        const flicker = flickerFactor(timeSec, 4.0, i * 1.1)
        lights.push({
          x: cx,
          y: cy,
          radius: 104 * flicker,
          color: '#fbbf24',
          intensity: 0.2,
          flickerSpeed: 4.0,
        })
        break
      }
      case 'bioluminescent_planter': {
        const flicker = flickerFactor(timeSec, 2.8, i * 0.7)
        lights.push({
          x: cx,
          y: cy,
          radius: 96 * flicker,
          color: i % 2 === 0 ? '#34d399' : '#22d3ee',
          intensity: 0.18,
          flickerSpeed: 2.8,
        })
        break
      }
      case 'herbology_table': {
        const flicker = flickerFactor(timeSec, 2.5, i)
        lights.push({
          x: cx,
          y: cy,
          radius: 90 * flicker,
          color: '#34d399',
          intensity: 0.15,
          flickerSpeed: 2.5,
        })
        break
      }
      case 'house_hourglasses': {
        const flicker = flickerFactor(timeSec, 3.2, i)
        lights.push({
          x: cx,
          y: cy,
          radius: 94 * flicker,
          color: '#fbbf24',
          intensity: 0.18,
          flickerSpeed: 3.2,
        })
        break
      }
      case 'charms_podium': {
        const flicker = flickerFactor(timeSec, 3.0, i)
        lights.push({
          x: cx,
          y: cy,
          radius: 92 * flicker,
          color: '#38bdf8',
          intensity: 0.17,
          flickerSpeed: 3.0,
        })
        break
      }
      case 'potions_cauldron': {
        const flicker = flickerFactor(timeSec, 4.4, i)
        lights.push({
          x: cx,
          y: cy,
          radius: 120 * flicker,
          color: Math.sin(timeSec * 2.2) >= 0 ? '#10b981' : '#a855f7',
          intensity: 0.22,
          flickerSpeed: 4.4,
        })
        break
      }
      case 'house_personal_chest': {
        const flicker = flickerFactor(timeSec, 2.8, i)
        lights.push({
          x: cx,
          y: cy,
          radius: 82 * flicker,
          color: '#fbbf24',
          intensity: 0.15,
          flickerSpeed: 2.8,
        })
        break
      }
      case 'stair_control_pedestal': {
        const flicker = flickerFactor(timeSec, 3.6, i)
        lights.push({
          x: cx,
          y: cy,
          radius: 96 * flicker,
          color: Math.sin(timeSec * 2.4) >= 0 ? '#38bdf8' : '#f59e0b',
          intensity: 0.2,
          flickerSpeed: 3.6,
        })
        break
      }
    }
  }

  // 2b. Velas flutuantes e candelabros no Salão Principal, brilho dos caldeirões na Masmorra de Poções
  if (roomId === 'great_hall') {
    const candleSpots = decor && decor.floatingCandles.length > 0
      ? decor.floatingCandles.filter((_, idx) => idx % 2 === 0).map(c => ({ x: c.x, y: c.baseY, phase: c.phase }))
      : [
          { x: -412, y: -150, phase: 0 }, { x: -412, y: 120, phase: 1 },
          { x: -172, y: -150, phase: 2 }, { x: -172, y: 120, phase: 3 },
          { x: 172, y: -150, phase: 4 }, { x: 172, y: 120, phase: 5 },
          { x: 412, y: -150, phase: 6 }, { x: 412, y: 120, phase: 7 },
        ]
    for (let i = 0; i < candleSpots.length; i++) {
      const spot = candleSpots[i]
      const flicker = flickerFactor(timeSec, 4.6, spot.phase)
      lights.push({
        x: spot.x,
        y: spot.y + Math.sin(timeSec * 2.1 + spot.phase) * 4,
        radius: 82 * flicker,
        color: '#fbbf24',
        intensity: 0.14,
        flickerSpeed: 4.6,
      })
    }
    // Halos quentes dos candelabros de latão nas 4 mesas e na Mesa dos Professores
    for (let i = 0; i < GREAT_HALL_CANDELABRA_POSITIONS.length; i++) {
      const pos = GREAT_HALL_CANDELABRA_POSITIONS[i]
      const flicker = flickerFactor(timeSec, 5.0, i * 0.7)
      lights.push({
        x: pos.x,
        y: pos.y,
        radius: 74 * flicker,
        color: '#fbbf24',
        intensity: 0.13,
        flickerSpeed: 5.0,
      })
    }
  } else if (roomId === 'charms_classroom') {
    // Halos azul-celeste suaves nas cristaleiras de artefatos encantados
    for (let i = 0; i < CHARMS_CABINET_POSITIONS.length; i++) {
      const cab = CHARMS_CABINET_POSITIONS[i]
      const flicker = flickerFactor(timeSec, 2.8, i * 1.3)
      lights.push({
        x: cab.x + 20,
        y: cab.y + 56,
        radius: 86 * flicker,
        color: '#38bdf8',
        intensity: 0.14,
        flickerSpeed: 2.8,
      })
    }
    // Halos dourados quentes nas velas das carteiras e da mesa do professor
    for (let i = 0; i < CHARMS_DESK_CANDLE_POSITIONS.length; i++) {
      const pos = CHARMS_DESK_CANDLE_POSITIONS[i]
      const flicker = flickerFactor(timeSec, 4.6, i * 0.9)
      lights.push({
        x: pos.x,
        y: pos.y,
        radius: 68 * flicker,
        color: '#fbbf24',
        intensity: 0.13,
        flickerSpeed: 4.6,
      })
    }
  } else if (roomId === 'castle_grounds') {
    // Braseiros do Portão Norte
    for (let i = 0; i < GROUNDS_NORTH_BRAZIERS.length; i++) {
      const b = GROUNDS_NORTH_BRAZIERS[i]
      lights.push({
        x: b.x,
        y: b.y,
        radius: 108 * flickerFactor(timeSec, 5.2, i * 1.1),
        color: '#f97316',
        intensity: 0.2,
        flickerSpeed: 5.2,
      })
    }
    // Lanternas penduradas da Pérgola NW
    for (let i = 0; i < GROUNDS_PERGOLA_LANTERNS.length; i++) {
      const l = GROUNDS_PERGOLA_LANTERNS[i]
      lights.push({
        x: l.x,
        y: l.y,
        radius: 76 * flickerFactor(timeSec, 4.2, i * 0.8),
        color: '#fbbf24',
        intensity: 0.14,
        flickerSpeed: 4.2,
      })
    }
    // Flores Lunares dos 4 canteiros
    for (let i = 0; i < GROUNDS_LUNAR_FLOWER_POSITIONS.length; i++) {
      const f = GROUNDS_LUNAR_FLOWER_POSITIONS[i]
      lights.push({
        x: f.x,
        y: f.y,
        radius: 72 * flickerFactor(timeSec, 2.4, i * 1.3),
        color: '#7dd3fc',
        intensity: 0.14,
        flickerSpeed: 2.4,
      })
    }
    // Círculo de Menires Rúnicos SW
    lights.push({
      x: GROUNDS_MENHIR_CENTER.x,
      y: GROUNDS_MENHIR_CENTER.y,
      radius: 132 * flickerFactor(timeSec, 2.2, 0.7),
      color: '#38bdf8',
      intensity: 0.18,
      flickerSpeed: 2.2,
    })
  } else if (roomId === 'black_lake_bridge') {
    // Farol Arcano do Mirante Leste
    lights.push({
      x: BLACK_LAKE_BEACON_POS.x,
      y: BLACK_LAKE_BEACON_POS.y,
      radius: 150 * flickerFactor(timeSec, 3.0, 0.4),
      color: '#fbbf24',
      intensity: 0.22,
      flickerSpeed: 3.0,
    })
    // Lanternas nas proas dos 2 barcos atracados
    for (let i = 0; i < BLACK_LAKE_BOAT_LANTERNS.length; i++) {
      const b = BLACK_LAKE_BOAT_LANTERNS[i]
      lights.push({
        x: b.x,
        y: b.y + Math.sin(timeSec * 1.8 + b.phase) * 2,
        radius: 78 * flickerFactor(timeSec, 4.4, b.phase),
        color: '#fbbf24',
        intensity: 0.16,
        flickerSpeed: 4.4,
      })
    }
    // Brilho ciano/esmeralda suave nos cardumes de peixes luminosos
    for (let i = 0; i < BLACK_LAKE_FISH_GLOW_SPOTS.length; i++) {
      const f = BLACK_LAKE_FISH_GLOW_SPOTS[i]
      lights.push({
        x: f.x,
        y: f.y,
        radius: 68 * flickerFactor(timeSec, 2.2, f.phase),
        color: i % 2 === 0 ? '#38bdf8' : '#34d399',
        intensity: 0.12,
        flickerSpeed: 2.2,
      })
    }
  } else if (roomId === 'potions_dungeon') {
    const benchSpots = [
      { x: -344, y: -182, color: '#10b981' },
      { x: -224, y: -182, color: '#a855f7' },
      { x: 216, y: -182, color: '#a855f7' },
      { x: 336, y: -182, color: '#10b981' },
      { x: -344, y: 138, color: '#10b981' },
      { x: -224, y: 138, color: '#a855f7' },
      { x: 216, y: 138, color: '#a855f7' },
      { x: 336, y: 138, color: '#10b981' },
    ]
    for (let i = 0; i < benchSpots.length; i++) {
      const spot = benchSpots[i]
      const flicker = flickerFactor(timeSec, 3.6, i * 0.9)
      lights.push({
        x: spot.x,
        y: spot.y,
        radius: 88 * flicker,
        color: spot.color,
        intensity: 0.16,
        flickerSpeed: 3.6,
      })
    }
    // Halos das estantes de boticário
    for (let i = 0; i < POTIONS_APOTHECARY_GLOW_SPOTS.length; i++) {
      const g = POTIONS_APOTHECARY_GLOW_SPOTS[i]
      lights.push({
        x: g.x,
        y: g.y,
        radius: 84 * flickerFactor(timeSec, 2.8, g.phase),
        color: g.color,
        intensity: 0.14,
        flickerSpeed: 2.8,
      })
    }
    // Braseiros esmeralda do Portal Norte
    for (let i = 0; i < POTIONS_PORTAL_BRAZIERS.length; i++) {
      const b = POTIONS_PORTAL_BRAZIERS[i]
      lights.push({
        x: b.x,
        y: b.y,
        radius: 104 * flickerFactor(timeSec, 4.6, b.phase),
        color: '#10b981',
        intensity: 0.19,
        flickerSpeed: 4.6,
      })
    }
    // Arandelas de ferro forjado nas paredes
    for (let i = 0; i < POTIONS_SCONCE_POSITIONS.length; i++) {
      const sc = POTIONS_SCONCE_POSITIONS[i]
      lights.push({
        x: sc.x,
        y: sc.y,
        radius: 92 * flickerFactor(timeSec, 4.8, sc.phase),
        color: sc.color,
        intensity: 0.16,
        flickerSpeed: 4.8,
      })
    }
  } else if (roomId === 'bruma_alta_valley') {
    for (let i = 0; i < BRUMA_ALTA_LAMPS.length; i++) {
      const lamp = BRUMA_ALTA_LAMPS[i]
      if (Math.hypot(lamp.x - wizard.position.x, lamp.y - wizard.position.y) > 960) continue
      const flicker = flickerFactor(timeSec, 3.8, lamp.phase)
      lights.push({
        x: lamp.x,
        y: lamp.y - 20,
        radius: 128 * flicker,
        color: lamp.color,
        intensity: 0.22,
        flickerSpeed: 3.8,
      })
    }
    for (let i = 0; i < BRUMA_ALTA_WALK_IN_BUILDINGS.length; i++) {
      const b = BRUMA_ALTA_WALK_IN_BUILDINGS[i]
      const cx = b.bounds.x + b.bounds.width / 2
      const cy = b.bounds.y + b.bounds.height / 2
      if (Math.hypot(cx - wizard.position.x, cy - wizard.position.y) > 1020) continue
      const flicker = flickerFactor(timeSec, 2.8, i * 1.1)
      lights.push({
        x: cx,
        y: cy,
        radius: 170 * flicker,
        color: b.accentColor,
        intensity: 0.18,
        flickerSpeed: 2.8,
      })
    }
    // Halos quentes das velas nas mesas e do balcão da Taverna dos Três Caldeirões
    if (Math.hypot(-300 - wizard.position.x, -440 - wizard.position.y) < 620) {
      for (const [idx, [tx, ty]] of ([[-360, -420], [-250, -420], [-150, -415], [-470, -510]] as const).entries()) {
        lights.push({
          x: tx,
          y: ty,
          radius: 86 * flickerFactor(timeSec, 4.8, idx * 0.9),
          color: '#fbbf24',
          intensity: 0.16,
          flickerSpeed: 4.8,
        })
      }
    }
  } else if (roomId === 'bruma_alta_tavern_2f') {
    for (const [idx, [tx, ty]] of ([[-286, -146], [286, -146], [-286, 144], [0, -260]] as const).entries()) {
      lights.push({
        x: tx,
        y: ty,
        radius: (idx === 3 ? 160 : 102) * flickerFactor(timeSec, 4.5, idx * 1.1),
        color: idx === 3 ? '#f59e0b' : '#fbbf24',
        intensity: idx === 3 ? 0.24 : 0.17,
        flickerSpeed: 4.5,
      })
    }
  } else if (roomId.startsWith('dormitory_')) {
    const houseId = roomId.replace('dormitory_', '') as AcademyHouseId
    const spots = DORMITORY_LIGHT_SPOTS[houseId]
    for (let i = 0; i < spots.length; i++) {
      const sp = spots[i]
      const flicker = flickerFactor(timeSec, 2.6, sp.phase)
      lights.push({
        x: sp.x,
        y: sp.y,
        radius: sp.radius * flicker,
        color: sp.color,
        intensity: sp.intensity,
        flickerSpeed: 2.6,
      })
    }
  } else if (roomId === 'central_courtyard') {
    // Halos quentes nas lanternas de ferro do claustro
    for (let i = 0; i < COURTYARD_LANTERNS.length; i++) {
      const lantern = COURTYARD_LANTERNS[i]
      const flicker = flickerFactor(timeSec, 4.4, i * 0.8)
      lights.push({
        x: lantern.x,
        y: lantern.y - 22,
        radius: 104 * flicker,
        color: '#fbbf24',
        intensity: 0.16,
        flickerSpeed: 4.4,
      })
    }
    // Brilho azul-celeste refletindo na água da Fonte Arcana
    lights.push({
      x: COURTYARD_FOUNTAIN_CENTER.x,
      y: COURTYARD_FOUNTAIN_CENTER.y,
      radius: 150 * flickerFactor(timeSec, 2.0, 0.3),
      color: '#7dd3fc',
      intensity: 0.15,
      flickerSpeed: 2.0,
    })
  } else if (roomId === 'library') {
    // Halos quentes sobre os candelabros das mesas de estudo
    const candles = getLibraryCandlePositions()
    for (let i = 0; i < candles.length; i++) {
      const candle = candles[i]
      const flicker = flickerFactor(timeSec, 4.6, i * 1.1)
      lights.push({
        x: candle.x,
        y: candle.y,
        radius: 92 * flicker,
        color: '#fbbf24',
        intensity: 0.16,
        flickerSpeed: 4.6,
      })
    }
    // Halo quente sobre o Atril do Grimório
    lights.push({
      x: LIBRARY_LECTERN_CENTER.x,
      y: LIBRARY_LECTERN_CENTER.y,
      radius: 108 * flickerFactor(timeSec, 2.8, 0.5),
      color: '#fbbf24',
      intensity: 0.18,
      flickerSpeed: 2.8,
    })
    // Brilho dourado sutil nos livros encantados flutuantes
    for (let i = 0; i < LIBRARY_FLOATING_BOOKS.length; i++) {
      const book = LIBRARY_FLOATING_BOOKS[i]
      const flicker = flickerFactor(timeSec, 3.2, book.phase)
      lights.push({
        x: book.x,
        y: book.y + Math.sin(timeSec * 2 + book.phase) * 4,
        radius: 56 * flicker,
        color: '#fbbf24',
        intensity: 0.12,
        flickerSpeed: 3.2,
      })
    }
  } else if (roomId === 'grand_staircase') {
    // Halos quentes dourados nas arandelas das galerias
    for (let i = 0; i < STAIRCASE_SCONCE_POSITIONS.length; i++) {
      const sc = STAIRCASE_SCONCE_POSITIONS[i]
      const flicker = flickerFactor(timeSec, 5.0, sc.phase)
      lights.push({
        x: sc.x,
        y: sc.y,
        radius: 98 * flicker,
        color: '#fbbf24',
        intensity: 0.17,
        flickerSpeed: 5.0,
      })
    }
    // Halos dourados nas velas flutuantes do abismo
    for (let i = 0; i < STAIRCASE_ABYSS_CANDLES.length; i++) {
      const candle = STAIRCASE_ABYSS_CANDLES[i]
      const flicker = flickerFactor(timeSec, 4.2, candle.phase)
      lights.push({
        x: candle.x,
        y: candle.y + Math.sin(timeSec * 2.1 + candle.phase) * 5,
        radius: 64 * candle.scale * flicker,
        color: '#fbbf24',
        intensity: 0.14,
        flickerSpeed: 4.2,
      })
    }
    // Brilho arcano ciano/dourado nos lances de escada quando estiverem em aviso ou girando
    if (movingStaircase && (movingStaircase.phase === 'warning' || movingStaircase.phase === 'shifting')) {
      const shiftColor = movingStaircase.phase === 'shifting' ? '#38bdf8' : '#f59e0b'
      for (let i = 0; i < movingStaircase.flights.length; i++) {
        const flight = movingStaircase.flights[i]
        const midR = flight.innerRadius + flight.length * 0.5
        const fx = flight.pivotX + Math.cos(flight.currentAngleRad) * midR
        const fy = flight.pivotY + Math.sin(flight.currentAngleRad) * midR
        const flicker = flickerFactor(timeSec, 6.0, i * 1.3)
        lights.push({
          x: fx,
          y: fy,
          radius: 132 * flicker,
          color: shiftColor,
          intensity: 0.22,
          flickerSpeed: 6.0,
        })
      }
    }
  } else if (roomId === 'dueling_club') {
    // Halos quentes dourados nos 4 braseiros dos pilares monumentais
    for (let i = 0; i < DUELING_CLUB_PILLAR_BRAZIERS.length; i++) {
      const b = DUELING_CLUB_PILLAR_BRAZIERS[i]
      const flicker = flickerFactor(timeSec, 5.4, b.phase)
      lights.push({
        x: b.x,
        y: b.y,
        radius: 136 * flicker,
        color: '#fbbf24',
        intensity: 0.22,
        flickerSpeed: 5.4,
      })
    }
    // Halos nas arandelas das paredes
    for (let i = 0; i < DUELING_CLUB_SCONCES.length; i++) {
      const sc = DUELING_CLUB_SCONCES[i]
      const flicker = flickerFactor(timeSec, 4.8, sc.phase)
      lights.push({
        x: sc.x,
        y: sc.y,
        radius: 94 * flicker,
        color: '#fbbf24',
        intensity: 0.16,
        flickerSpeed: 4.8,
      })
    }
    // Brilho rúnico suave no centro do Tablado de Duelo
    lights.push({
      x: 0,
      y: 0,
      radius: 148 * flickerFactor(timeSec, 2.2, 0.5),
      color: '#fde047',
      intensity: 0.14,
      flickerSpeed: 2.2,
    })
  }

  // 2c. Tochas de parede e velas extras da decoração arquitetônica
  if (decor) {
    for (let i = 0; i < decor.wallTorches.length; i++) {
      const torch = decor.wallTorches[i]
      const flicker = flickerFactor(timeSec, 5.2, torch.phase)
      lights.push({
        x: torch.x,
        y: torch.y,
        radius: 92 * flicker,
        color: '#f59e0b',
        intensity: 0.16,
        flickerSpeed: 5.2,
      })
    }
  }

  // 3. Saídas / portais
  for (let i = 0; i < exits.length; i++) {
    const portal = exits[i]
    const cx = portal.bounds.x + portal.bounds.width / 2
    const cy = portal.bounds.y + portal.bounds.height / 2
    const flicker = flickerFactor(timeSec, 2.4, i * 0.9)
    lights.push({
      x: cx,
      y: cy,
      radius: 74 * flicker,
      color: '#38bdf8',
      intensity: 0.12,
      flickerSpeed: 2.4,
    })
  }

  // 4. Projéteis ativos
  for (const shot of projectiles) {
    lights.push({
      x: shot.position.x,
      y: shot.position.y,
      radius: shot.kind === 'ignis_bolt' ? 54 : 38,
      color: shot.kind === 'ignis_bolt' ? '#fb923c' : '#38bdf8',
      intensity: shot.kind === 'ignis_bolt' ? 0.18 : 0.14,
    })
  }

  // 5. Boss vivo
  if (boss && boss.hp > 0) {
    const speed = boss.enraged ? 5.6 : 3.0
    const flicker = flickerFactor(timeSec, speed, 1.7)
    lights.push({
      x: boss.position.x,
      y: boss.position.y,
      radius: (boss.enraged ? 176 : 144) * flicker,
      color: boss.enraged ? '#ef4444' : '#38bdf8',
      intensity: boss.enraged ? 0.24 : 0.18,
      flickerSpeed: speed,
    })
  }

  if (artificialLightBoost > 1.01) {
    const radiusBoost = 1 + (artificialLightBoost - 1) * 0.25
    for (let i = 0; i < lights.length; i++) {
      lights[i].radius *= radiusBoost
      lights[i].intensity = Math.min(0.45, lights[i].intensity * artificialLightBoost)
    }
  }

  return lights
}

export function renderDynamicLighting(
  ctx: CanvasRenderingContext2D,
  lights: readonly LightSourceDescriptor[],
): void {
  if (lights.length === 0) return
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < lights.length; i++) {
    const light = lights[i]
    if (light.radius <= 0 || light.intensity <= 0) continue
    const gradient = ctx.createRadialGradient(light.x, light.y, 0, light.x, light.y, light.radius)
    gradient.addColorStop(0, hexWithAlpha(light.color, light.intensity))
    gradient.addColorStop(0.55, hexWithAlpha(light.color, light.intensity * 0.35))
    gradient.addColorStop(1, hexWithAlpha(light.color, 0))
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export function renderScreenVignette(
  ctx: CanvasRenderingContext2D,
  viewportSize: Size,
  vignetteAlpha: number,
): void {
  const { width, height } = viewportSize
  if (width <= 0 || height <= 0 || vignetteAlpha <= 0) return
  const cx = width / 2
  const cy = height / 2
  const outerRadius = Math.hypot(cx, cy)
  const innerRadius = outerRadius * 0.48

  ctx.save()
  const gradient = ctx.createRadialGradient(cx, cy, innerRadius, cx, cy, outerRadius)
  gradient.addColorStop(0, 'rgba(4, 7, 15, 0)')
  gradient.addColorStop(1, `rgba(4, 7, 15, ${Math.min(0.6, vignetteAlpha).toFixed(3)})`)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}
