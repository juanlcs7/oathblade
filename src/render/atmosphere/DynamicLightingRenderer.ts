import type { BossEntityState } from '../../core/bosses/BossTypes'
import type { ProjectileEntity } from '../../core/combat/Projectile'
import type { WizardState } from '../../core/entities/Wizard'
import type { InteractiveProp, RoomId, RoomPortal } from '../../core/world/RoomTypes'
import type { Size } from '../../shared/types'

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
  wizard,
  props,
  exits,
  projectiles,
  boss,
  timeSec,
  secretChestOpened = false,
  secretWallUnlocked = false,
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
