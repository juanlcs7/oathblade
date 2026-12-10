import type { BossEntityState } from '../../core/bosses/BossTypes'
import type { ProjectileEntity } from '../../core/combat/Projectile'
import type { WizardState } from '../../core/entities/Wizard'
import type { InteractiveProp, RoomId, RoomPortal } from '../../core/world/RoomTypes'
import type { Size } from '../../shared/types'
import type { RoomArchitecturalDecor } from '../castle/CastleLifeSystem'
import {
  getLibraryCandlePositions,
  LIBRARY_FLOATING_BOOKS,
  LIBRARY_LECTERN_CENTER,
} from '../castle/LibraryLayout'
import { COURTYARD_FOUNTAIN_CENTER, COURTYARD_LANTERNS } from '../castle/CourtyardLayout'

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
        lights.push({
          x: cx,
          y: cy,
          radius: 112 * flicker,
          color: Math.sin(timeSec * 2.5 + i) >= 0 ? '#10b981' : '#22d3ee',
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
    }
  }

  // 2b. Velas flutuantes no Salão Principal e brilho dos caldeirões na Masmorra de Poções
  if (roomId === 'great_hall') {
    const candleSpots = [
      { x: -412, y: -150 }, { x: -412, y: 120 },
      { x: -172, y: -150 }, { x: -172, y: 120 },
      { x: 172, y: -150 }, { x: 172, y: 120 },
      { x: 412, y: -150 }, { x: 412, y: 120 },
    ]
    for (let i = 0; i < candleSpots.length; i++) {
      const spot = candleSpots[i]
      const flicker = flickerFactor(timeSec, 4.8, i * 0.9)
      lights.push({
        x: spot.x,
        y: spot.y + Math.sin(timeSec * 2.0 + i) * 4,
        radius: 86 * flicker,
        color: '#fde047',
        intensity: 0.16,
        flickerSpeed: 4.8,
      })
    }
  } else if (roomId === 'potions_dungeon') {
    const benchSpots = [
      { x: -280, y: -182, color: '#10b981' },
      { x: 280, y: -182, color: '#a855f7' },
      { x: -280, y: 138, color: '#a855f7' },
      { x: 280, y: 138, color: '#10b981' },
    ]
    for (let i = 0; i < benchSpots.length; i++) {
      const spot = benchSpots[i]
      const flicker = flickerFactor(timeSec, 3.6, i * 1.1)
      lights.push({
        x: spot.x,
        y: spot.y,
        radius: 96 * flicker,
        color: spot.color,
        intensity: 0.16,
        flickerSpeed: 3.6,
      })
    }
  } else if (roomId === 'dormitory_viperion') {
    // Brilho esmeralda vindo das janelas submersas do Lago Negro
    for (let i = 0; i < 2; i++) {
      const wx = i === 0 ? -230 : 230
      const flicker = flickerFactor(timeSec, 2.2, i * 1.4)
      lights.push({
        x: wx,
        y: -410,
        radius: 148 * flicker,
        color: '#10b981',
        intensity: 0.2,
        flickerSpeed: 2.2,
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
