import {
  ACADEMY_HOUSE_IDS,
  type AcademyHouseId,
  type HairColorId,
  type HairStyleId,
  type SkinToneId,
  type WizardAppearance,
} from '../../core/character/HouseSystem'
import {
  isPointOnFlight,
  type MovingStaircaseState,
} from '../../core/world/MovingStaircaseSystem'
import type { RoomDefinition, RoomId } from '../../core/world/RoomTypes'
import {
  findNearestWalkablePoint,
  isPositionWalkable,
  resolveEntityMovement,
} from '../../core/world/WalkabilityValidator'

export const AMBIENT_NPC_RADIUS = 15

export type AmbientStudentBehavior = 'strolling' | 'reading' | 'chatting'

export interface AmbientStudentEntity {
  id: string
  houseId: AcademyHouseId
  skinToneId: WizardAppearance['skinToneId']
  hairStyleId: WizardAppearance['hairStyleId']
  hairColorId: WizardAppearance['hairColorId']
  x: number
  y: number
  homeX: number
  homeY: number
  patrolRadius: number
  angle: number
  speed: number
  facingAngle: number
  behavior: AmbientStudentBehavior
  phaseOffset: number
}

export interface FloatingCandleSpec {
  x: number
  baseY: number
  phase: number
  bobAmplitude: number
}

export interface AnimatedPortraitSpec {
  x: number
  y: number
  frameVariant: 0 | 1 | 2
  phase: number
}

export interface WallTorchSpec {
  x: number
  y: number
  phase: number
}

export interface StainedGlassBeamSpec {
  x: number
  y: number
  width: number
  height: number
  color: string
  alpha: number
}

export interface RoomArchitecturalDecor {
  floatingCandles: FloatingCandleSpec[]
  animatedPortraits: AnimatedPortraitSpec[]
  wallTorches: WallTorchSpec[]
  stainedGlassBeams: StainedGlassBeamSpec[]
}

const COMBAT_ROOMS = new Set<RoomId>(['dueling_club', 'boss_sanctum', 'secret_chamber'])

const SKIN_TONES: readonly SkinToneId[] = ['fair', 'warm', 'olive', 'brown', 'deep']
const HAIR_STYLES: readonly HairStyleId[] = ['short_messy', 'side_part', 'long_flowing', 'tied_bun']
const HAIR_COLORS: readonly HairColorId[] = ['black', 'chestnut', 'auburn', 'blonde', 'silver']
const BEHAVIORS: readonly AmbientStudentBehavior[] = ['strolling', 'reading', 'chatting']

interface StudentSpot {
  x: number
  y: number
  patrolRadius: number
  behavior: AmbientStudentBehavior
}

const ROOM_STUDENT_SPOTS: Partial<Record<RoomId, StudentSpot[]>> = {
  central_courtyard: [
    { x: -240, y: -220, patrolRadius: 48, behavior: 'strolling' },
    { x: 260, y: -230, patrolRadius: 42, behavior: 'chatting' },
    { x: -290, y: 180, patrolRadius: 50, behavior: 'strolling' },
    { x: 240, y: 190, patrolRadius: 36, behavior: 'reading' },
    { x: -120, y: 240, patrolRadius: 44, behavior: 'chatting' },
  ],
  great_hall: [
    { x: -28, y: -60, patrolRadius: 36, behavior: 'strolling' },
    { x: 28, y: 100, patrolRadius: 34, behavior: 'chatting' },
    { x: -300, y: -290, patrolRadius: 32, behavior: 'chatting' },
    { x: 300, y: -290, patrolRadius: 32, behavior: 'reading' },
    { x: -300, y: 270, patrolRadius: 36, behavior: 'strolling' },
    { x: 300, y: 270, patrolRadius: 32, behavior: 'chatting' },
  ],
  grand_staircase: [
    { x: -455, y: -120, patrolRadius: 42, behavior: 'strolling' },
    { x: 455, y: -120, patrolRadius: 42, behavior: 'chatting' },
    { x: 0, y: -450, patrolRadius: 36, behavior: 'reading' },
    { x: 110, y: 445, patrolRadius: 44, behavior: 'strolling' },
  ],
  library: [
    { x: 130, y: -150, patrolRadius: 30, behavior: 'reading' },
    { x: 160, y: 120, patrolRadius: 36, behavior: 'strolling' },
    { x: -120, y: 40, patrolRadius: 28, behavior: 'reading' },
  ],
  charms_classroom: [
    { x: -240, y: -210, patrolRadius: 26, behavior: 'reading' },
    { x: 240, y: -210, patrolRadius: 26, behavior: 'chatting' },
    { x: 0, y: 150, patrolRadius: 42, behavior: 'strolling' },
  ],
  castle_grounds: [
    { x: -170, y: -250, patrolRadius: 52, behavior: 'strolling' },
    { x: 170, y: -240, patrolRadius: 48, behavior: 'chatting' },
    { x: -180, y: 220, patrolRadius: 54, behavior: 'strolling' },
    { x: 180, y: 240, patrolRadius: 40, behavior: 'reading' },
  ],
  herbology_greenhouse: [
    { x: -220, y: -60, patrolRadius: 44, behavior: 'strolling' },
    { x: 210, y: 60, patrolRadius: 40, behavior: 'reading' },
    { x: -180, y: 90, patrolRadius: 38, behavior: 'chatting' },
  ],
  dormitory_ignisval: [
    { x: -150, y: -90, patrolRadius: 34, behavior: 'reading' },
    { x: 150, y: -90, patrolRadius: 36, behavior: 'chatting' },
    { x: 0, y: 40, patrolRadius: 40, behavior: 'strolling' },
  ],
  dormitory_aethelgard: [
    { x: -150, y: -90, patrolRadius: 34, behavior: 'reading' },
    { x: 150, y: -90, patrolRadius: 36, behavior: 'reading' },
    { x: 0, y: 40, patrolRadius: 40, behavior: 'strolling' },
  ],
  dormitory_viperion: [
    { x: -150, y: -90, patrolRadius: 34, behavior: 'chatting' },
    { x: 150, y: -90, patrolRadius: 36, behavior: 'reading' },
    { x: 0, y: 40, patrolRadius: 40, behavior: 'strolling' },
  ],
  dormitory_terravale: [
    { x: -150, y: -90, patrolRadius: 34, behavior: 'chatting' },
    { x: 150, y: -90, patrolRadius: 36, behavior: 'reading' },
    { x: 0, y: 40, patrolRadius: 40, behavior: 'strolling' },
  ],
  bruma_alta_valley: [
    { x: -1500, y: 0, patrolRadius: 56, behavior: 'strolling' },
    { x: -240, y: -80, patrolRadius: 62, behavior: 'chatting' },
    { x: 120, y: 80, patrolRadius: 62, behavior: 'strolling' },
    { x: 460, y: -60, patrolRadius: 54, behavior: 'chatting' },
    { x: 1080, y: 260, patrolRadius: 48, behavior: 'strolling' },
  ],
  bruma_alta_tavern_2f: [
    { x: -140, y: 20, patrolRadius: 38, behavior: 'chatting' },
    { x: 140, y: 40, patrolRadius: 38, behavior: 'reading' },
  ],
}

export function createAmbientStudentsForRoom(
  room: RoomDefinition,
  movingStaircase?: MovingStaircaseState,
): AmbientStudentEntity[] {
  if (COMBAT_ROOMS.has(room.id)) return []
  const spots = ROOM_STUDENT_SPOTS[room.id]
  if (!spots || spots.length === 0) return []

  const lockedHouse: AcademyHouseId | null = room.id.startsWith('dormitory_')
    ? (room.id.replace('dormitory_', '') as AcademyHouseId)
    : null

  return spots.map((spot, idx) => {
    const houseId = lockedHouse ?? ACADEMY_HOUSE_IDS[idx % ACADEMY_HOUSE_IDS.length]
    const angle = (idx * 1.7) % (Math.PI * 2)
    const safeHome = findNearestWalkablePoint(room, spot.x, spot.y, AMBIENT_NPC_RADIUS, movingStaircase)
    return {
      id: `${room.id}_student_${idx}`,
      houseId,
      skinToneId: SKIN_TONES[(idx * 2 + room.id.length) % SKIN_TONES.length],
      hairStyleId: HAIR_STYLES[(idx + room.id.length) % HAIR_STYLES.length],
      hairColorId: HAIR_COLORS[(idx * 3 + room.id.length) % HAIR_COLORS.length],
      x: safeHome.x,
      y: safeHome.y,
      homeX: safeHome.x,
      homeY: safeHome.y,
      patrolRadius: spot.patrolRadius,
      angle,
      speed: spot.behavior === 'strolling' ? 0.55 + (idx % 3) * 0.12 : 0.25,
      facingAngle: angle + Math.PI / 2,
      behavior: spot.behavior ?? BEHAVIORS[idx % BEHAVIORS.length],
      phaseOffset: idx * 1.15,
    }
  })
}

export function updateAmbientStudents(
  students: AmbientStudentEntity[],
  dt: number,
  room: RoomDefinition,
  movingStaircase?: MovingStaircaseState,
): void {
  if (!Number.isFinite(dt) || dt <= 0) return

  for (let i = 0; i < students.length; i++) {
    const s = students[i]

    // Proteção na Escadaria Monumental: nunca deixar NPC cair no vão quando um lance girar
    if (room.id === 'grand_staircase' && movingStaircase) {
      const onFlight = movingStaircase.flights.find(f => isPointOnFlight(f, s.x, s.y, 10))
      if (onFlight && movingStaircase.phase === 'shifting') {
        const safe = findNearestWalkablePoint(room, s.homeX, s.homeY, AMBIENT_NPC_RADIUS, movingStaircase)
        s.x = safe.x
        s.y = safe.y
      }
    }

    if (!isPositionWalkable(room, s.x, s.y, AMBIENT_NPC_RADIUS, movingStaircase)) {
      const safe = findNearestWalkablePoint(room, s.x, s.y, AMBIENT_NPC_RADIUS, movingStaircase)
      s.x = safe.x
      s.y = safe.y
      s.homeX = safe.x
      s.homeY = safe.y
    }

    s.angle += s.speed * dt
    if (s.behavior === 'strolling') {
      const desiredX = s.homeX + Math.cos(s.angle) * s.patrolRadius
      const desiredY = s.homeY + Math.sin(s.angle) * (s.patrolRadius * 0.65)
      const stepDx = desiredX - s.x
      const stepDy = desiredY - s.y
      const dist = Math.hypot(stepDx, stepDy)
      const maxStep = Math.max(24, Math.abs(s.speed) * s.patrolRadius * 2.2) * dt
      const scale = dist > maxStep && dist > 0.001 ? maxStep / dist : 1
      const nextX = s.x + stepDx * scale
      const nextY = s.y + stepDy * scale

      const resolved = resolveEntityMovement(
        room,
        s.x,
        s.y,
        nextX,
        nextY,
        AMBIENT_NPC_RADIUS,
        movingStaircase,
      )
      const movedX = resolved.x - s.x
      const movedY = resolved.y - s.y
      s.x = resolved.x
      s.y = resolved.y

      if (resolved.didCollide) {
        // Dá meia-volta naturalmente ao tocar parede, móvel ou balaustrada
        s.speed = -s.speed
        s.angle += Math.PI * 0.65
        s.facingAngle = Math.atan2(-stepDy, -stepDx)
      } else if (Math.hypot(movedX, movedY) > 0.01) {
        s.facingAngle = Math.atan2(movedY, movedX)
      }
    } else {
      // Leitura ou conversa: pequenas oscilações de direção no lugar
      s.facingAngle = Math.sin(s.angle + s.phaseOffset) * 0.45 + (s.behavior === 'reading' ? Math.PI / 2 : 0)
    }
  }
}

export function resolveRoomArchitecturalDecor(room: RoomDefinition): RoomArchitecturalDecor {
  const halfW = room.size.width / 2
  const halfH = room.size.height / 2
  const floatingCandles: FloatingCandleSpec[] = []
  const animatedPortraits: AnimatedPortraitSpec[] = []
  const wallTorches: WallTorchSpec[] = []
  const stainedGlassBeams: StainedGlassBeamSpec[] = []

  if (room.id === 'great_hall') {
    // 24 velas flutuantes distribuídas em 4 fileiras de 6 sobre as 4 mesas das Casas
    const cols = [-412, -172, 172, 412]
    const rows = [-190, -116, -42, 32, 106, 180]
    let idx = 0
    for (const cx of cols) {
      for (const cy of rows) {
        floatingCandles.push({
          x: cx + ((idx % 3) - 1) * 14,
          baseY: cy,
          phase: idx * 0.68,
          bobAmplitude: 4 + (idx % 4),
        })
        idx++
      }
    }
    stainedGlassBeams.push(
      { x: -340, y: -320, width: 120, height: 220, color: '#fde047', alpha: 0.06 },
      { x: 220, y: -320, width: 120, height: 220, color: '#fb923c', alpha: 0.06 },
    )
  }

  if (room.id === 'grand_staircase') {
    const xs = [-420, -280, -140, 140, 280, 420]
    xs.forEach((x, idx) => {
      animatedPortraits.push({
        x,
        y: -halfH + 10,
        frameVariant: (idx % 3) as 0 | 1 | 2,
        phase: idx * 0.9,
      })
    })
  } else if (room.id === 'library') {
    // Centralizados nos pilares de parede entre os janelões (janelas em x = -330, -150, 30, 210)
    const xs = [-240, -60, 120, 300]
    xs.forEach((x, idx) => {
      animatedPortraits.push({
        x,
        y: -halfH + 10,
        frameVariant: (idx % 3) as 0 | 1 | 2,
        phase: idx * 1.1,
      })
    })
  } else if (room.id === 'charms_classroom') {
    // Alinhados nos pilares laterais ao lado da Lousa Rúnica e entre os janelões (-390, -235, 235, 390)
    const xs = [-470, -312, 312, 470]
    xs.forEach((x, idx) => {
      animatedPortraits.push({
        x,
        y: -halfH + 10,
        frameVariant: (idx % 3) as 0 | 1 | 2,
        phase: idx * 1.3,
      })
    })
  }

  if (
    room.id === 'potions_dungeon' ||
    room.id === 'boss_sanctum' ||
    room.id === 'secret_chamber' ||
    room.id === 'central_courtyard'
  ) {
    const insetX = halfW - 90
    const insetY = halfH - 20
    const positions = [
      { x: -insetX, y: -insetY },
      { x: insetX, y: -insetY },
      { x: -insetX, y: insetY - 10 },
      { x: insetX, y: insetY - 10 },
    ]
    positions.forEach((pos, idx) => {
      wallTorches.push({ x: pos.x, y: pos.y, phase: idx * 1.25 })
    })
  }

  if (room.id === 'dormitory_aethelgard') {
    stainedGlassBeams.push(
      { x: -240, y: -260, width: 110, height: 190, color: '#93c5fd', alpha: 0.08 },
      { x: 130, y: -260, width: 110, height: 190, color: '#cbd5e1', alpha: 0.08 },
    )
  } else if (room.id === 'dormitory_viperion') {
    stainedGlassBeams.push(
      { x: -270, y: -360, width: 90, height: 220, color: '#10b981', alpha: 0.1 },
      { x: 180, y: -360, width: 90, height: 220, color: '#34d399', alpha: 0.1 },
    )
  }

  return {
    floatingCandles,
    animatedPortraits,
    wallTorches,
    stainedGlassBeams,
  }
}
