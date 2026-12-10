import type { Rect, Size, Vector2D } from '../../shared/types'
import type { WallCollider } from '../physics/Collision'
import type { RoomDefinition, RoomId, RoomPortal } from './RoomTypes'

const names: Record<RoomId, string> = {
  central_courtyard: 'Pátio Central',
  dueling_club: 'Clube de Duelos',
  wand_workshop: 'Oficina do Artesão',
  library: 'Biblioteca & Torre Astral',
  secret_chamber: 'Câmara Oculta',
  boss_sanctum: 'Câmara do Guardião',
}

const courtyard = { width: 1600, height: 1200 }
const arena = { width: 1300, height: 900 }
const wing = { width: 900, height: 700 }
const chamber = { width: 700, height: 600 }
const WALL = 24

function wall(id: string, x: number, y: number, width: number, height: number): WallCollider {
  return { id, bounds: { x, y, width, height } }
}

function perimeter({ width, height }: Size): WallCollider[] {
  const x = -width / 2
  const y = -height / 2
  return [
    wall('north', x, y, width, WALL),
    wall('south', x, -y - WALL, width, WALL),
    wall('west', x, y + WALL, WALL, height - 2 * WALL),
    wall('east', -x - WALL, y + WALL, WALL, height - 2 * WALL),
  ]
}

// O gatilho ocupa o piso junto à parede. Mesmo durante o cooldown a borda continua sólida.
function portal(id: string, bounds: Rect, targetRoomId: RoomId, targetSpawn: Vector2D): RoomPortal {
  return { id, bounds, targetRoomId, label: names[targetRoomId], targetSpawn }
}

export const CASTLE_ROOMS: Record<RoomId, RoomDefinition> = {
  central_courtyard: {
    id: 'central_courtyard', name: names.central_courtyard, subtitle: 'Átrio das Três Alas',
    ambientTheme: 'courtyard', size: courtyard, spawnPoint: { x: 0, y: -112 },
    walls: [...perimeter(courtyard), wall('fountain', -52, -52, 104, 104),
      wall('secret-west', 536, 380, 24, 196), wall('secret-east', 696, 380, 24, 196)],
    portals: [
      portal('north', { x: -64, y: -576, width: 128, height: 32 }, 'dueling_club', { x: 0, y: 336 }),
      portal('east', { x: 744, y: -64, width: 32, height: 128 }, 'wand_workshop', { x: -336, y: 0 }),
      portal('west', { x: -776, y: -64, width: 32, height: 128 }, 'library', { x: 336, y: 0 }),
      portal('southeast', { x: 564, y: 544, width: 128, height: 32 }, 'secret_chamber', { x: 0, y: -180 }),
      portal('southwest', { x: -480, y: 544, width: 128, height: 32 }, 'boss_sanctum', { x: 0, y: 400 }),
    ],
    props: [{
      id: 'quest-board', kind: 'quest_board', label: 'Mural da Academia',
      bounds: { x: -170, y: -125, width: 64, height: 28 }, interactRadius: 76,
    }, {
      id: 'academy-monitor', kind: 'npc', label: 'Monitor da Academia',
      bounds: { x: 64, y: -127, width: 28, height: 32 }, interactRadius: 80,
      dialogueLines: [
        'Quer praticar? Atravesse a porta norte do pátio. O boneco do Clube de Duelos está à sua espera.',
        'Reparou na tocha apagada, a sudeste da fonte? Ela guarda uma passagem antiga. Dizem que as runas ainda respondem à chama.',
      ],
    }, {
      id: 'courtyard_secret_wall', kind: 'secret_wall', label: 'Parede Rúnica', solid: true,
      bounds: { x: 560, y: 380, width: 136, height: 28 }, interactRadius: 0,
    }, {
      id: 'courtyard_ancient_torch', kind: 'ancient_torch', label: 'Tocha Antiga',
      bounds: { x: 559, y: 339, width: 18, height: 20 }, interactRadius: 82,
    }, {
      id: 'courtyard_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: 180, y: -130, width: 56, height: 34 }, interactRadius: 80,
    }],
  },
  dueling_club: {
    id: 'dueling_club', name: names.dueling_club, subtitle: 'Salão de Treinamento',
    ambientTheme: 'arena', size: arena, spawnPoint: { x: 0, y: 336 },
    walls: [
      ...perimeter(arena),
      wall('pillar-nw', -256, -176, 64, 64), wall('pillar-ne', 192, -176, 64, 64),
      wall('pillar-sw', -256, 112, 64, 64), wall('pillar-se', 192, 112, 64, 64),
    ],
    portals: [portal('south', { x: -64, y: 394, width: 128, height: 32 }, 'central_courtyard', { x: 0, y: -486 })],
    props: [{
      id: 'ranked-scoreboard', kind: 'duel_ladder', label: 'Arbítrio do Clube / Placar Ranqueado',
      bounds: { x: -160, y: 290, width: 64, height: 40 }, interactRadius: 86,
    }, {
      id: 'training-dummy', kind: 'training_dummy', label: 'Boneco de Treino',
      bounds: { x: 94, y: -104, width: 36, height: 40 }, interactRadius: 72,
    }, {
      id: 'training-dummy-east', kind: 'training_dummy', label: 'Boneco de Treino Leste',
      bounds: { x: 189, y: -104, width: 36, height: 40 }, interactRadius: 72,
    }, {
      id: 'dueling_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: 110, y: 290, width: 56, height: 34 }, interactRadius: 80,
    }],
  },
  wand_workshop: {
    id: 'wand_workshop', name: names.wand_workshop, subtitle: 'Ateliê de Varinhas',
    ambientTheme: 'workshop', size: wing, spawnPoint: { x: -336, y: 0 },
    walls: [...perimeter(wing), wall('materials', 90, -254, 200, 40)],
    portals: [portal('west', { x: -426, y: -64, width: 32, height: 128 }, 'central_courtyard', { x: 686, y: 0 })],
    props: [{
      id: 'wand-bench', kind: 'wand_bench', label: 'Bancada da Varinha',
      bounds: { x: -85, y: -28, width: 108, height: 56 }, interactRadius: 84,
    }, {
      id: 'workshop_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: 240, y: -20, width: 56, height: 34 }, interactRadius: 80,
    }],
  },
  library: {
    id: 'library', name: names.library, subtitle: 'Arquivo Celeste',
    ambientTheme: 'library', size: wing, spawnPoint: { x: 336, y: 0 },
    walls: [...perimeter(wing), wall('stacks-north', -290, -202, 224, 40), wall('stacks-south', -290, 162, 224, 40)],
    portals: [portal('east', { x: 394, y: -64, width: 32, height: 128 }, 'central_courtyard', { x: -686, y: 0 })],
    props: [{
      id: 'grimoire', kind: 'grimoire_lectern', label: 'Atril do Grimório',
      bounds: { x: 10, y: -22, width: 56, height: 44 }, interactRadius: 80,
    }, {
      id: 'library_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: -240, y: -17, width: 56, height: 34 }, interactRadius: 80,
    }],
  },
  boss_sanctum: {
    id: 'boss_sanctum', name: names.boss_sanctum, subtitle: 'Santuário das Runas Antigas',
    ambientTheme: 'crypt', size: { width: 1500, height: 1100 }, spawnPoint: { x: 0, y: 400 },
    walls: [...perimeter({ width: 1500, height: 1100 }),
      wall('ancient-nw', -380, -300, 72, 72), wall('ancient-ne', 308, -300, 72, 72),
      wall('ancient-sw', -380, 180, 72, 72), wall('ancient-se', 308, 180, 72, 72)],
    portals: [portal('south', { x: -64, y: 494, width: 128, height: 32 }, 'central_courtyard', { x: -416, y: 440 })],
    props: [{ id: 'guardian-altar', kind: 'boss_altar', label: 'Altar do Guardião',
      bounds: { x: 92, y: 360, width: 64, height: 48 }, interactRadius: 100 }, {
      id: 'boss_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: -220, y: 367, width: 56, height: 34 }, interactRadius: 80,
    }],
  },
  secret_chamber: {
    id: 'secret_chamber', name: names.secret_chamber, subtitle: 'Tesouro dos Fundadores',
    ambientTheme: 'crypt', size: chamber, spawnPoint: { x: 0, y: -180 },
    walls: perimeter(chamber),
    portals: [portal('north', { x: -64, y: -276, width: 128, height: 32 }, 'central_courtyard', { x: 628, y: 305 })],
    props: [{
      id: 'mirror_oath_altar', kind: 'secret_trial_altar', label: 'Altar do Juramento Oculto',
      bounds: { x: -28, y: -106, width: 56, height: 36 }, interactRadius: 84,
    }, {
      id: 'founder_secret_chest', kind: 'secret_chest', label: 'Baú Antigo',
      bounds: { x: -26, y: -15, width: 52, height: 30 }, interactRadius: 80,
    }, {
      id: 'secret_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: 160, y: -180, width: 56, height: 34 }, interactRadius: 80,
    }],
  },
}
