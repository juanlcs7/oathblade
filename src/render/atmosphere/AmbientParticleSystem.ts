import type { RoomId } from '../../core/world/RoomTypes'

export const MAX_AMBIENT_PARTICLES = 65

export interface RoomAtmosphereProfile {
  roomId: RoomId
  particleCount: number
  primaryColor: string
  secondaryColor: string
  velocityRange: { minX: number; maxX: number; minY: number; maxY: number }
  sizeRange: { min: number; max: number }
  vignetteAlpha: number
}

export interface AmbientParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  phase: number
  colorKind: 0 | 1
}

export interface RoomBoundsSpec {
  width: number
  height: number
  originX?: number
  originY?: number
}

export const ROOM_ATMOSPHERE_PROFILES: Record<RoomId, RoomAtmosphereProfile> = {
  central_courtyard: {
    roomId: 'central_courtyard',
    particleCount: 36,
    primaryColor: '#a7f3d0',
    secondaryColor: '#fde68a',
    velocityRange: { minX: -10, maxX: 10, minY: -18, maxY: -6 },
    sizeRange: { min: 2, max: 3 },
    vignetteAlpha: 0.24,
  },
  dueling_club: {
    roomId: 'dueling_club',
    particleCount: 30,
    primaryColor: '#fbbf24',
    secondaryColor: '#93c5fd',
    velocityRange: { minX: -8, maxX: 8, minY: -14, maxY: -5 },
    sizeRange: { min: 2, max: 3 },
    vignetteAlpha: 0.14,
  },
  wand_workshop: {
    roomId: 'wand_workshop',
    particleCount: 38,
    primaryColor: '#fb923c',
    secondaryColor: '#fde047',
    velocityRange: { minX: -12, maxX: 12, minY: -26, maxY: -10 },
    sizeRange: { min: 2, max: 4 },
    vignetteAlpha: 0.24,
  },
  library: {
    roomId: 'library',
    particleCount: 42,
    primaryColor: '#c4b5fd',
    secondaryColor: '#fef08a',
    velocityRange: { minX: -6, maxX: 6, minY: -10, maxY: 6 },
    sizeRange: { min: 2, max: 3 },
    vignetteAlpha: 0.24,
  },
  boss_sanctum: {
    roomId: 'boss_sanctum',
    particleCount: 48,
    primaryColor: '#38bdf8',
    secondaryColor: '#94a3b8',
    velocityRange: { minX: -14, maxX: 14, minY: -24, maxY: -8 },
    sizeRange: { min: 2, max: 4 },
    vignetteAlpha: 0.14,
  },
  secret_chamber: {
    roomId: 'secret_chamber',
    particleCount: 34,
    primaryColor: '#34d399',
    secondaryColor: '#fde047',
    velocityRange: { minX: -9, maxX: 9, minY: -16, maxY: -5 },
    sizeRange: { min: 2, max: 4 },
    vignetteAlpha: 0.24,
  },
  castle_grounds: {
    roomId: 'castle_grounds',
    particleCount: 64,
    primaryColor: '#fde047',
    secondaryColor: '#86efac',
    velocityRange: { minX: -12, maxX: 12, minY: -12, maxY: 6 },
    sizeRange: { min: 2, max: 4 },
    vignetteAlpha: 0.12,
  },
  black_lake_bridge: {
    roomId: 'black_lake_bridge',
    particleCount: 40,
    primaryColor: '#7dd3fc',
    secondaryColor: '#cbd5e1',
    velocityRange: { minX: 6, maxX: 20, minY: -6, maxY: 6 },
    sizeRange: { min: 2, max: 4 },
    vignetteAlpha: 0.14,
  },
  herbology_greenhouse: {
    roomId: 'herbology_greenhouse',
    particleCount: 44,
    primaryColor: '#34d399',
    secondaryColor: '#fbbf24',
    velocityRange: { minX: -10, maxX: 10, minY: -18, maxY: -5 },
    sizeRange: { min: 2, max: 4 },
    vignetteAlpha: 0.14,
  },
  bruma_alta_valley: {
    roomId: 'bruma_alta_valley',
    particleCount: 48,
    primaryColor: '#e0f2fe',
    secondaryColor: '#fef08a',
    velocityRange: { minX: -12, maxX: 10, minY: 14, maxY: 32 },
    sizeRange: { min: 2, max: 4 },
    vignetteAlpha: 0.14,
  },
  bruma_alta_tavern_2f: {
    roomId: 'bruma_alta_tavern_2f',
    particleCount: 28,
    primaryColor: '#fde68a',
    secondaryColor: '#fb923c',
    velocityRange: { minX: -5, maxX: 5, minY: -12, maxY: -4 },
    sizeRange: { min: 2, max: 3 },
    vignetteAlpha: 0.18,
  },
  great_hall: {
    roomId: 'great_hall',
    particleCount: 46,
    primaryColor: '#fde047',
    secondaryColor: '#fb923c',
    velocityRange: { minX: -6, maxX: 6, minY: -16, maxY: -4 },
    sizeRange: { min: 2, max: 4 },
    vignetteAlpha: 0.2,
  },
  grand_staircase: {
    roomId: 'grand_staircase',
    particleCount: 38,
    primaryColor: '#e2e8f0',
    secondaryColor: '#93c5fd',
    velocityRange: { minX: -8, maxX: 8, minY: -12, maxY: 6 },
    sizeRange: { min: 2, max: 3 },
    vignetteAlpha: 0.2,
  },
  charms_classroom: {
    roomId: 'charms_classroom',
    particleCount: 36,
    primaryColor: '#38bdf8',
    secondaryColor: '#c084fc',
    velocityRange: { minX: -9, maxX: 9, minY: -14, maxY: -4 },
    sizeRange: { min: 2, max: 3 },
    vignetteAlpha: 0.18,
  },
  potions_dungeon: {
    roomId: 'potions_dungeon',
    particleCount: 44,
    primaryColor: '#10b981',
    secondaryColor: '#a855f7',
    velocityRange: { minX: -10, maxX: 10, minY: -20, maxY: -6 },
    sizeRange: { min: 2, max: 4 },
    vignetteAlpha: 0.24,
  },
  dormitory_ignisval: {
    roomId: 'dormitory_ignisval',
    particleCount: 36,
    primaryColor: '#f59e0b',
    secondaryColor: '#ef4444',
    velocityRange: { minX: -8, maxX: 8, minY: -16, maxY: -5 },
    sizeRange: { min: 2, max: 3 },
    vignetteAlpha: 0.16,
  },
  dormitory_aethelgard: {
    roomId: 'dormitory_aethelgard',
    particleCount: 38,
    primaryColor: '#93c5fd',
    secondaryColor: '#e2e8f0',
    velocityRange: { minX: -7, maxX: 7, minY: -12, maxY: 4 },
    sizeRange: { min: 2, max: 3 },
    vignetteAlpha: 0.16,
  },
  dormitory_viperion: {
    roomId: 'dormitory_viperion',
    particleCount: 40,
    primaryColor: '#10b981',
    secondaryColor: '#6ee7b7',
    velocityRange: { minX: -10, maxX: 10, minY: -8, maxY: 8 },
    sizeRange: { min: 2, max: 4 },
    vignetteAlpha: 0.18,
  },
  dormitory_terravale: {
    roomId: 'dormitory_terravale',
    particleCount: 36,
    primaryColor: '#fde047',
    secondaryColor: '#86efac',
    velocityRange: { minX: -9, maxX: 9, minY: -10, maxY: 6 },
    sizeRange: { min: 2, max: 3 },
    vignetteAlpha: 0.15,
  },
}

export function resolveRoomAtmosphereProfile(roomId: RoomId): RoomAtmosphereProfile {
  return ROOM_ATMOSPHERE_PROFILES[roomId]
}

function wrapCoordinate(value: number, origin: number, span: number): number {
  const offset = value - origin
  const wrapped = ((offset % span) + span) % span
  return origin + wrapped
}

export class AmbientParticleSystem {
  private readonly pool: AmbientParticle[]
  private activeCount = 0
  private profile: RoomAtmosphereProfile = ROOM_ATMOSPHERE_PROFILES.central_courtyard
  private seed = 0x51a7f3

  constructor() {
    this.pool = Array.from({ length: MAX_AMBIENT_PARTICLES }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 2,
      alpha: 0.5,
      phase: 0,
      colorKind: 0,
    }))
  }

  private nextRand(): number {
    this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0
    return this.seed / 4294967296
  }

  private randBetween(min: number, max: number): number {
    return min + (max - min) * this.nextRand()
  }

  get currentProfile(): RoomAtmosphereProfile {
    return this.profile
  }

  get particles(): readonly AmbientParticle[] {
    return this.pool.slice(0, this.activeCount)
  }

  resetForRoom(roomId: RoomId, roomBounds: RoomBoundsSpec): void {
    this.profile = resolveRoomAtmosphereProfile(roomId)
    this.activeCount = Math.max(0, Math.min(MAX_AMBIENT_PARTICLES, Math.floor(this.profile.particleCount)))
    const originX = roomBounds.originX ?? 0
    const originY = roomBounds.originY ?? 0
    const width = Math.max(1, roomBounds.width)
    const height = Math.max(1, roomBounds.height)
    const { velocityRange, sizeRange } = this.profile

    for (let i = 0; i < this.activeCount; i++) {
      const p = this.pool[i]
      p.x = originX + this.nextRand() * width
      p.y = originY + this.nextRand() * height
      p.vx = this.randBetween(velocityRange.minX, velocityRange.maxX)
      p.vy = this.randBetween(velocityRange.minY, velocityRange.maxY)
      p.size = Math.round(this.randBetween(sizeRange.min, sizeRange.max))
      p.alpha = this.randBetween(0.28, 0.72)
      p.phase = this.nextRand() * Math.PI * 2
      p.colorKind = this.nextRand() < 0.65 ? 0 : 1
    }
  }

  update(dt: number, roomBounds: RoomBoundsSpec, intensityMultiplier = 1): void {
    if (!Number.isFinite(dt) || dt <= 0 || roomBounds.width <= 0 || roomBounds.height <= 0) return
    const speed = Number.isFinite(intensityMultiplier) && intensityMultiplier > 0 ? intensityMultiplier : 1
    const originX = roomBounds.originX ?? 0
    const originY = roomBounds.originY ?? 0
    const { width, height } = roomBounds

    for (let i = 0; i < this.activeCount; i++) {
      const p = this.pool[i]
      p.phase += dt * 1.8 * speed
      const swayX = Math.sin(p.phase) * 7
      p.x = wrapCoordinate(p.x + (p.vx + swayX) * dt * speed, originX, width)
      p.y = wrapCoordinate(p.y + p.vy * dt * speed, originY, height)
    }
  }
}

export function renderAmbientParticles(
  ctx: CanvasRenderingContext2D,
  particles: readonly AmbientParticle[],
  profile: RoomAtmosphereProfile,
  viewportWorldBounds: { left: number; top: number; right: number; bottom: number },
): void {
  const { left, top, right, bottom } = viewportWorldBounds
  ctx.save()
  ctx.imageSmoothingEnabled = false
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]
    if (p.x < left || p.x > right || p.y < top || p.y > bottom) continue
    const pulse = 0.75 + 0.25 * Math.sin(p.phase)
    ctx.globalAlpha = p.alpha * pulse
    ctx.fillStyle = p.colorKind === 0 ? profile.primaryColor : profile.secondaryColor
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size)
  }
  ctx.restore()
}
