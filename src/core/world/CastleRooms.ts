import type { Rect, Size, Vector2D } from '../../shared/types'
import type { WallCollider } from '../physics/Collision'
import {
  BRUMA_ALTA_SIZE,
  BRUMA_TAVERN_2F_SIZE,
  buildBrumaAltaProps,
  buildBrumaAltaWalls,
  buildTavern2fProps,
  buildTavern2fWalls,
} from './BrumaAltaWorld'
import type { RoomDefinition, RoomId, RoomPortal } from './RoomTypes'

const names: Record<RoomId, string> = {
  central_courtyard: 'Pátio Central',
  dueling_club: 'Clube de Duelos',
  wand_workshop: 'Oficina do Artesão',
  library: 'Biblioteca & Torre Astral',
  secret_chamber: 'Câmara Oculta',
  boss_sanctum: 'Câmara do Guardião',
  castle_grounds: 'Jardins da Academia',
  black_lake_bridge: 'Ponte & Lago Negro',
  herbology_greenhouse: 'Estufas de Herbologia',
  great_hall: 'Salão Principal',
  grand_staircase: 'Escadaria Monumental',
  charms_classroom: 'Sala de Feitiços',
  potions_dungeon: 'Masmorra de Poções',
  dormitory_ignisval: 'Sala Comunal Ignisval',
  dormitory_aethelgard: 'Sala Comunal Aethelgard',
  dormitory_viperion: 'Sala Comunal Viperion',
  dormitory_terravale: 'Sala Comunal Terravale',
  bruma_alta_valley: 'Vila de Bruma-Alta',
  bruma_alta_tavern_2f: 'Mezanino dos Três Caldeirões (2º Andar)',
}

const courtyard = { width: 1600, height: 1200 }
const arena = { width: 1300, height: 900 }
const wing = { width: 900, height: 700 }
const chamber = { width: 700, height: 600 }
const grounds = { width: 1920, height: 1440 }
const blackLake = { width: 1280, height: 880 }
const greenhouse = { width: 1120, height: 880 }
const greatHall = { width: 1280, height: 1040 }
const grandStaircase = { width: 1120, height: 1120 }
const charmsRoom = { width: 1080, height: 880 }
const potionsDungeon = { width: 1120, height: 920 }
const dormitorySize = { width: 1040, height: 880 }
const WALL = 24

function wall(id: string, x: number, y: number, width: number, height: number, tag?: string): WallCollider {
  return tag ? { id, bounds: { x, y, width, height }, tag } : { id, bounds: { x, y, width, height } }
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
    floorId: 'ground_floor', zoneLabel: 'Térreo',
    ambientTheme: 'courtyard', size: courtyard, spawnPoint: { x: 0, y: -112 },
    walls: [...perimeter(courtyard), wall('fountain', -52, -52, 104, 104),
      wall('secret-west', 536, 380, 24, 196), wall('secret-east', 696, 380, 24, 196)],
    portals: [
      portal('north', { x: -64, y: -576, width: 128, height: 32 }, 'dueling_club', { x: 0, y: 336 }),
      portal('northeast', { x: 320, y: -576, width: 128, height: 32 }, 'great_hall', { x: 0, y: 420 }),
      portal('northwest', { x: -448, y: -576, width: 128, height: 32 }, 'grand_staircase', { x: 0, y: 460 }),
      portal('east', { x: 744, y: -64, width: 32, height: 128 }, 'wand_workshop', { x: -336, y: 0 }),
      portal('west', { x: -776, y: -64, width: 32, height: 128 }, 'library', { x: 336, y: 0 }),
      portal('south', { x: -64, y: 544, width: 128, height: 32 }, 'castle_grounds', { x: 0, y: -610 }),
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
    }, {
      id: 'clue_rune_courtyard', kind: 'quest_clue', label: 'Marca Rúnica do Sol', solid: false,
      bounds: { x: 220, y: 180, width: 32, height: 32 }, interactRadius: 76,
    }],
  },
  dueling_club: {
    id: 'dueling_club', name: names.dueling_club, subtitle: 'Salão de Treinamento',
    floorId: 'ground_floor', zoneLabel: 'Térreo',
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
    floorId: 'ground_floor', zoneLabel: 'Térreo',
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
    floorId: 'first_floor', zoneLabel: '1º Andar',
    ambientTheme: 'library', size: wing, spawnPoint: { x: 336, y: 0 },
    walls: [...perimeter(wing), wall('stacks-north', -290, -202, 224, 40), wall('stacks-south', -290, 162, 224, 40)],
    portals: [
      portal('east', { x: 394, y: -64, width: 32, height: 128 }, 'central_courtyard', { x: -686, y: 0 }),
      portal('south', { x: -64, y: 294, width: 128, height: 32 }, 'grand_staircase', { x: -460, y: 0 }),
    ],
    props: [{
      id: 'library_grimoire_lectern', kind: 'grimoire_lectern', label: 'Atril do Grimório',
      bounds: { x: 10, y: -22, width: 56, height: 44 }, interactRadius: 80,
    }, {
      id: 'library_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: -240, y: -17, width: 56, height: 34 }, interactRadius: 80,
    }, {
      id: 'clue_library_guardian_note', kind: 'quest_clue', label: 'Pergaminho do Guardião', solid: false,
      bounds: { x: 130, y: -120, width: 32, height: 32 }, interactRadius: 76,
    }],
  },
  boss_sanctum: {
    id: 'boss_sanctum', name: names.boss_sanctum, subtitle: 'Santuário das Runas Antigas',
    floorId: 'dungeons', zoneLabel: 'Masmorras',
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
    floorId: 'dungeons', zoneLabel: 'Masmorras',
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
  castle_grounds: {
    id: 'castle_grounds', name: names.castle_grounds, subtitle: 'Bosque & Alamedas Externas',
    floorId: 'grounds', zoneLabel: 'Área Externa',
    ambientTheme: 'grounds', size: grounds, spawnPoint: { x: 0, y: -610 },
    walls: [
      ...perimeter(grounds),
      // Árvores centenárias nos 4 quadrantes (carvalhos antigos e salgueiros)
      wall('tree-nw-1', -740, -520, 108, 108),
      wall('tree-nw-2', -320, -510, 104, 104),
      wall('tree-ne-1', 632, -520, 108, 108),
      wall('tree-ne-2', 216, -510, 104, 104),
      wall('tree-sw-1', -740, 412, 108, 108),
      wall('tree-sw-2', -320, 440, 104, 104),
      wall('tree-se-1', 632, 412, 108, 108),
      wall('tree-se-2', 216, 440, 104, 104),
      // Canteiros floridos talhados em pedra ao redor da praça central
      wall('bed-nw', -320, -210, 104, 58),
      wall('bed-ne', 216, -210, 104, 58),
      wall('bed-sw', -320, 152, 104, 58),
      wall('bed-se', 216, 152, 104, 58),
      // Marcos naturais dos quadrantes (Pérgola NW, Lago Ornamental NE, Menires SW)
      wall('pergola-nw', -610, -350, 160, 112, 'grounds_pergola'),
      wall('pond-ne', 410, -360, 210, 140, 'grounds_pond'),
      wall('menhir-sw', -540, 250, 110, 96, 'grounds_menhirs'),
    ],
    portals: [
      portal('north', { x: -64, y: -696, width: 128, height: 32 }, 'central_courtyard', { x: 0, y: 470 }),
      portal('south', { x: -64, y: 664, width: 128, height: 32 }, 'bruma_alta_valley', { x: -2060, y: 0 }),
      portal('east', { x: 904, y: -64, width: 32, height: 128 }, 'black_lake_bridge', { x: -540, y: 0 }),
      portal('west', { x: -936, y: -64, width: 32, height: 128 }, 'herbology_greenhouse', { x: 460, y: 0 }),
    ],
    props: [{
      id: 'grounds_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: -28, y: -250, width: 56, height: 34 }, interactRadius: 80,
    }, {
      id: 'grounds_lantern_n1', kind: 'garden_lantern', label: 'Lampião do Jardim',
      bounds: { x: -108, y: -510, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }, {
      id: 'grounds_lantern_n2', kind: 'garden_lantern', label: 'Lampião do Jardim',
      bounds: { x: 88, y: -510, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }, {
      id: 'grounds_lantern_nw', kind: 'garden_lantern', label: 'Lampião do Jardim',
      bounds: { x: -136, y: -154, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }, {
      id: 'grounds_lantern_ne', kind: 'garden_lantern', label: 'Lampião do Jardim',
      bounds: { x: 116, y: -154, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }, {
      id: 'grounds_lantern_sw', kind: 'garden_lantern', label: 'Lampião do Jardim',
      bounds: { x: -136, y: 126, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }, {
      id: 'grounds_lantern_se', kind: 'garden_lantern', label: 'Lampião do Jardim',
      bounds: { x: 116, y: 126, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }, {
      id: 'grounds_lantern_w', kind: 'garden_lantern', label: 'Lampião do Jardim',
      bounds: { x: -640, y: -96, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }, {
      id: 'grounds_lantern_e', kind: 'garden_lantern', label: 'Lampião do Jardim',
      bounds: { x: 620, y: -96, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }],
  },
  black_lake_bridge: {
    id: 'black_lake_bridge', name: names.black_lake_bridge, subtitle: 'Travessia das Águas Profundas',
    floorId: 'grounds', zoneLabel: 'Área Externa',
    ambientTheme: 'lake', size: blackLake, spawnPoint: { x: -540, y: 0 },
    waterZones: [
      { x: -420, y: -416, width: 1036, height: 300 },
      { x: -420, y: 116, width: 660, height: 300 },
      { x: 360, y: 116, width: 256, height: 300 },
      { x: 240, y: 276, width: 120, height: 140 },
    ],
    walls: [
      ...perimeter(blackLake),
      wall('water-north', -420, -416, 1036, 300),
      wall('water-south-west', -420, 116, 660, 300),
      wall('water-south-east', 360, 116, 256, 300),
      wall('water-south-pier', 240, 276, 120, 140),
    ],
    portals: [
      portal('west', { x: -616, y: -64, width: 32, height: 128 }, 'castle_grounds', { x: 830, y: 0 }),
    ],
    props: [{
      id: 'lake_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: -500, y: -200, width: 56, height: 34 }, interactRadius: 80,
    }, {
      id: 'bridge_lantern_1', kind: 'garden_lantern', label: 'Lampião da Ponte',
      bounds: { x: -240, y: -110, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }, {
      id: 'bridge_lantern_2', kind: 'garden_lantern', label: 'Lampião da Ponte',
      bounds: { x: 80, y: -110, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }, {
      id: 'bridge_lantern_3', kind: 'garden_lantern', label: 'Lampião da Ponte',
      bounds: { x: 400, y: -110, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }, {
      id: 'pier_lantern', kind: 'garden_lantern', label: 'Lampião do Pier',
      bounds: { x: 290, y: 236, width: 20, height: 28 }, interactRadius: 0, solid: false,
    }],
  },
  herbology_greenhouse: {
    id: 'herbology_greenhouse', name: names.herbology_greenhouse, subtitle: 'Jardim de Flora Arcana',
    floorId: 'grounds', zoneLabel: 'Área Externa',
    ambientTheme: 'greenhouse', size: greenhouse, spawnPoint: { x: 460, y: 0 },
    walls: [
      ...perimeter(greenhouse),
      wall('planter-nw', -380, -280, 220, 72),
      wall('planter-ne', 80, -280, 220, 72),
      wall('planter-sw', -380, 208, 220, 72),
      wall('planter-se', 80, 208, 220, 72),
    ],
    portals: [
      portal('east', { x: 504, y: -64, width: 32, height: 128 }, 'castle_grounds', { x: -860, y: 0 }),
    ],
    props: [{
      id: 'herbology_table', kind: 'herbology_table', label: 'Bancada de Herbologia',
      bounds: { x: -60, y: -26, width: 108, height: 52 }, interactRadius: 84,
    }, {
      id: 'greenhouse_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: 280, y: -150, width: 56, height: 34 }, interactRadius: 80,
    }, {
      id: 'bio_plant_nw', kind: 'bioluminescent_planter', label: 'Flora Bioluminescente',
      bounds: { x: -290, y: -264, width: 40, height: 40 }, interactRadius: 0, solid: false,
    }, {
      id: 'bio_plant_ne', kind: 'bioluminescent_planter', label: 'Flora Bioluminescente',
      bounds: { x: 170, y: -264, width: 40, height: 40 }, interactRadius: 0, solid: false,
    }, {
      id: 'bio_plant_sw', kind: 'bioluminescent_planter', label: 'Flora Bioluminescente',
      bounds: { x: -290, y: 224, width: 40, height: 40 }, interactRadius: 0, solid: false,
    }, {
      id: 'bio_plant_se', kind: 'bioluminescent_planter', label: 'Flora Bioluminescente',
      bounds: { x: 170, y: 224, width: 40, height: 40 }, interactRadius: 0, solid: false,
    }],
  },
  great_hall: {
    id: 'great_hall', name: names.great_hall, subtitle: 'Salão das Quatro Casas',
    floorId: 'ground_floor', zoneLabel: 'Térreo',
    ambientTheme: 'great_hall', size: greatHall, spawnPoint: { x: 0, y: 420 },
    walls: [
      ...perimeter(greatHall),
      wall('high-table', -260, -400, 520, 56, 'head_table'),
      wall('table-ignisval', -460, -210, 96, 440, 'house_table_ignisval'),
      wall('table-aethelgard', -220, -210, 96, 440, 'house_table_aethelgard'),
      wall('table-viperion', 124, -210, 96, 440, 'house_table_viperion'),
      wall('table-terravale', 364, -210, 96, 440, 'house_table_terravale'),
    ],
    portals: [
      portal('south', { x: -64, y: 464, width: 128, height: 32 }, 'central_courtyard', { x: 384, y: -486 }),
      portal('west', { x: -616, y: 300, width: 32, height: 128 }, 'grand_staircase', { x: 460, y: 0 }),
      portal('east', { x: 584, y: 300, width: 32, height: 128 }, 'dormitory_terravale', { x: -420, y: 0 }),
    ],
    props: [{
      id: 'house_hourglasses', kind: 'house_hourglasses', label: 'Ampulhetas das Casas',
      bounds: { x: 180, y: 330, width: 72, height: 36 }, interactRadius: 80,
    }, {
      id: 'great_hall_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: -320, y: 330, width: 56, height: 34 }, interactRadius: 80,
    }],
  },
  grand_staircase: {
    id: 'grand_staircase', name: names.grand_staircase, subtitle: 'Torre das Escadas Móveis',
    floorId: 'first_floor', zoneLabel: '1º Andar',
    ambientTheme: 'staircase', size: grandStaircase, spawnPoint: { x: 0, y: 460 },
    walls: [
      ...perimeter(grandStaircase),
      wall('balustrade-nw', -260, -260, 120, 96, 'stair_balustrade'),
      wall('balustrade-ne', 140, -260, 120, 96, 'stair_balustrade'),
      wall('balustrade-sw', -260, 164, 120, 96, 'stair_balustrade'),
      wall('balustrade-se', 140, 164, 120, 96, 'stair_balustrade'),
    ],
    portals: [
      portal('south', { x: -64, y: 504, width: 128, height: 32 }, 'central_courtyard', { x: -384, y: -486 }),
      portal('east', { x: 504, y: -64, width: 32, height: 128 }, 'great_hall', { x: -530, y: 364 }),
      portal('west', { x: -536, y: -64, width: 32, height: 128 }, 'library', { x: 0, y: 230 }),
      portal('north', { x: -64, y: -536, width: 128, height: 32 }, 'charms_classroom', { x: 0, y: 340 }),
      portal('southeast', { x: 260, y: 504, width: 128, height: 32 }, 'potions_dungeon', { x: 0, y: -360 }),
      portal('northeast', { x: 504, y: -420, width: 32, height: 128 }, 'dormitory_ignisval', { x: -420, y: 0 }),
      portal('northwest', { x: -536, y: -420, width: 32, height: 128 }, 'dormitory_aethelgard', { x: 420, y: 0 }),
    ],
    props: [{
      id: 'staircase_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: -28, y: -17, width: 56, height: 34 }, interactRadius: 80,
    }, {
      id: 'stair_control_pedestal', kind: 'stair_control_pedestal', label: 'Alavanca Rúnica das Escadas',
      bounds: { x: 74, y: -17, width: 38, height: 34 }, interactRadius: 82,
    }, {
      id: 'clue_rune_staircase', kind: 'quest_clue', label: 'Marca Rúnica do Movimento', solid: false,
      bounds: { x: -16, y: 80, width: 32, height: 32 }, interactRadius: 76,
    }],
  },
  charms_classroom: {
    id: 'charms_classroom', name: names.charms_classroom, subtitle: 'Aula de Encantamentos',
    floorId: 'first_floor', zoneLabel: '1º Andar',
    ambientTheme: 'classroom', size: charmsRoom, spawnPoint: { x: 0, y: 340 },
    walls: [
      ...perimeter(charmsRoom),
      wall('prof-desk', -110, -320, 220, 48, 'classroom_desk'),
      wall('desk-row1-w', -340, -140, 180, 44, 'classroom_desk'),
      wall('desk-row1-e', 160, -140, 180, 44, 'classroom_desk'),
      wall('desk-row2-w', -340, 40, 180, 44, 'classroom_desk'),
      wall('desk-row2-e', 160, 40, 180, 44, 'classroom_desk'),
    ],
    portals: [
      portal('south', { x: -64, y: 384, width: 128, height: 32 }, 'grand_staircase', { x: 0, y: -460 }),
    ],
    props: [{
      id: 'charms_podium', kind: 'charms_podium', label: 'Púlpito de Feitiços',
      bounds: { x: -28, y: -230, width: 56, height: 38 }, interactRadius: 82,
    }, {
      id: 'charms_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: 340, y: 260, width: 56, height: 34 }, interactRadius: 80,
    }],
  },
  potions_dungeon: {
    id: 'potions_dungeon', name: names.potions_dungeon, subtitle: 'Laboratório Subterrâneo de Poções',
    floorId: 'dungeons', zoneLabel: 'Masmorras',
    ambientTheme: 'dungeon', size: potionsDungeon, spawnPoint: { x: 0, y: -360 },
    walls: [
      ...perimeter(potionsDungeon),
      wall('alchemy-nw', -380, -210, 200, 56, 'alchemy_bench'),
      wall('alchemy-ne', 180, -210, 200, 56, 'alchemy_bench'),
      wall('alchemy-sw', -380, 110, 200, 56, 'alchemy_bench'),
      wall('alchemy-se', 180, 110, 200, 56, 'alchemy_bench'),
    ],
    portals: [
      portal('north', { x: -64, y: -436, width: 128, height: 32 }, 'grand_staircase', { x: 324, y: 420 }),
      portal('south', { x: -64, y: 404, width: 128, height: 32 }, 'dormitory_viperion', { x: 0, y: -340 }),
    ],
    props: [{
      id: 'potions_cauldron', kind: 'potions_cauldron', label: 'Caldeirão de Poções',
      bounds: { x: -28, y: -24, width: 56, height: 48 }, interactRadius: 84,
    }, {
      id: 'potions_hearth', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: 340, y: -340, width: 56, height: 34 }, interactRadius: 80,
    }, {
      id: 'clue_rune_potions', kind: 'quest_clue', label: 'Marca Rúnica da Alquimia', solid: false,
      bounds: { x: 200, y: -120, width: 32, height: 32 }, interactRadius: 76,
    }],
  },
  dormitory_ignisval: {
    id: 'dormitory_ignisval', name: names.dormitory_ignisval, subtitle: 'Torre do Leão Solar',
    floorId: 'second_floor', zoneLabel: '2º Andar • Torre Leste',
    ambientTheme: 'dormitory', size: dormitorySize, spawnPoint: { x: -420, y: 0 },
    walls: [
      ...perimeter(dormitorySize),
      wall('bed-ignisval-nw', -420, -356, 128, 72, 'canopy_bed_ignisval'),
      wall('bed-ignisval-ne', 240, -356, 128, 72, 'canopy_bed_ignisval'),
      wall('bed-ignisval-sw', -420, 276, 128, 72, 'canopy_bed_ignisval'),
      wall('sofa-ignisval-center', 28, -52, 56, 104, 'ignisval_sofa'),
      wall('chair-ignisval-n', 148, -142, 72, 58, 'house_armchair_ignisval'),
      wall('chair-ignisval-s', 148, 84, 72, 58, 'house_armchair_ignisval'),
    ],
    portals: [
      portal('west', { x: -496, y: -64, width: 32, height: 128 }, 'grand_staircase', { x: 420, y: -356 }),
    ],
    props: [{
      id: 'chest_ignisval', kind: 'house_personal_chest', label: 'Baú Pessoal da Casa', houseId: 'ignisval',
      bounds: { x: -30, y: -346, width: 60, height: 34 }, interactRadius: 82,
    }, {
      id: 'hearth_ignisval', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: 356, y: -18, width: 56, height: 36 }, interactRadius: 80,
    }],
  },
  dormitory_aethelgard: {
    id: 'dormitory_aethelgard', name: names.dormitory_aethelgard, subtitle: 'Torre da Águia Astral',
    floorId: 'second_floor', zoneLabel: '2º Andar • Torre Oeste',
    ambientTheme: 'dormitory', size: dormitorySize, spawnPoint: { x: 420, y: 0 },
    walls: [
      ...perimeter(dormitorySize),
      wall('shelf-aethelgard-w1', -430, -176, 48, 124, 'aethelgard_bookshelf'),
      wall('shelf-aethelgard-w2', -430, 52, 48, 124, 'aethelgard_bookshelf'),
      wall('shelf-aethelgard-e1', 300, -240, 48, 110, 'aethelgard_bookshelf'),
      wall('study-aethelgard-w', -296, -54, 96, 62, 'aethelgard_study_table'),
      wall('study-aethelgard-e', 180, -108, 96, 62, 'aethelgard_study_table'),
      wall('bed-aethelgard-sw', -420, 292, 128, 72, 'canopy_bed_aethelgard'),
      wall('bed-aethelgard-se', 292, 292, 128, 72, 'canopy_bed_aethelgard'),
    ],
    portals: [
      portal('east', { x: 464, y: -64, width: 32, height: 128 }, 'grand_staircase', { x: -420, y: -356 }),
    ],
    props: [{
      id: 'chest_aethelgard', kind: 'house_personal_chest', label: 'Baú Pessoal da Casa', houseId: 'aethelgard',
      bounds: { x: -240, y: -332, width: 60, height: 34 }, interactRadius: 82,
    }, {
      id: 'hearth_aethelgard', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: -28, y: 318, width: 56, height: 34 }, interactRadius: 80,
    }, {
      id: 'clue_observatory_astrolabe', kind: 'quest_clue', label: 'Astrolábio Celestial', solid: false,
      bounds: { x: -16, y: -280, width: 36, height: 36 }, interactRadius: 80,
    }],
  },
  dormitory_viperion: {
    id: 'dormitory_viperion', name: names.dormitory_viperion, subtitle: 'Salão Submerso da Serpente',
    floorId: 'dungeons', zoneLabel: 'Masmorras • Ala do Lago',
    ambientTheme: 'dormitory', size: dormitorySize, spawnPoint: { x: 0, y: -340 },
    walls: [
      ...perimeter(dormitorySize),
      wall('pillar-viperion-nw', -184, -196, 44, 48, 'viperion_pillar'),
      wall('pillar-viperion-ne', 140, -196, 44, 48, 'viperion_pillar'),
      wall('pillar-viperion-sw', -184, 52, 44, 48, 'viperion_pillar'),
      wall('pillar-viperion-se', 140, 52, 44, 48, 'viperion_pillar'),
      wall('sofa-viperion-w', -216, 178, 108, 52, 'viperion_sofa'),
      wall('sofa-viperion-e', 108, 178, 108, 52, 'viperion_sofa'),
      wall('bed-viperion-w', -444, -92, 128, 72, 'canopy_bed_viperion'),
      wall('bed-viperion-e', 316, -92, 128, 72, 'canopy_bed_viperion'),
    ],
    portals: [
      portal('north', { x: -64, y: -416, width: 128, height: 32 }, 'potions_dungeon', { x: 0, y: 320 }),
    ],
    props: [{
      id: 'chest_viperion', kind: 'house_personal_chest', label: 'Baú Pessoal da Casa', houseId: 'viperion',
      bounds: { x: 250, y: -250, width: 60, height: 34 }, interactRadius: 82,
    }, {
      id: 'hearth_viperion', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: -28, y: 316, width: 56, height: 34 }, interactRadius: 80,
    }],
  },
  dormitory_terravale: {
    id: 'dormitory_terravale', name: names.dormitory_terravale, subtitle: 'Refúgio do Texugo de Âmbar',
    floorId: 'ground_floor', zoneLabel: 'Térreo • Ala das Estufas',
    ambientTheme: 'dormitory', size: dormitorySize, spawnPoint: { x: -420, y: 0 },
    walls: [
      ...perimeter(dormitorySize),
      wall('table-terravale-center', -46, -38, 92, 76, 'terravale_round_table'),
      wall('chair-terravale-nw', -164, -94, 72, 60, 'house_armchair_terravale'),
      wall('chair-terravale-sw', -164, 54, 72, 60, 'house_armchair_terravale'),
      wall('chair-terravale-e', 92, -30, 72, 60, 'house_armchair_terravale'),
      wall('planter-terravale-n1', -380, -366, 136, 54, 'terravale_planter'),
      wall('planter-terravale-n2', 40, -366, 136, 54, 'terravale_planter'),
      wall('planter-terravale-s1', -380, 304, 136, 54, 'terravale_planter'),
      wall('bed-terravale-ne', 298, -330, 128, 72, 'canopy_bed_terravale'),
      wall('bed-terravale-se', 298, 246, 128, 72, 'canopy_bed_terravale'),
    ],
    portals: [
      portal('west', { x: -496, y: -64, width: 32, height: 128 }, 'great_hall', { x: 500, y: 364 }),
    ],
    props: [{
      id: 'chest_terravale', kind: 'house_personal_chest', label: 'Baú Pessoal da Casa', houseId: 'terravale',
      bounds: { x: -240, y: -230, width: 60, height: 34 }, interactRadius: 82,
    }, {
      id: 'hearth_terravale', kind: 'fast_travel_hearth', label: 'Lareira de Viagem Rápida',
      bounds: { x: -28, y: 274, width: 56, height: 34 }, interactRadius: 80,
    }],
  },
  bruma_alta_valley: {
    id: 'bruma_alta_valley',
    name: names.bruma_alta_valley,
    subtitle: 'Estrada do Vale & Vila Nevada',
    floorId: 'grounds',
    zoneLabel: 'Área Externa • Vila de Bruma-Alta',
    ambientTheme: 'village',
    size: BRUMA_ALTA_SIZE,
    spawnPoint: { x: -2060, y: 0 },
    walls: buildBrumaAltaWalls(),
    portals: [
      portal('west', { x: -2176, y: -72, width: 32, height: 144 }, 'castle_grounds', { x: 0, y: 600 }),
      portal('tavern_stairs_up', { x: -136, y: -592, width: 56, height: 40 }, 'bruma_alta_tavern_2f', { x: 340, y: 200 }),
    ],
    props: buildBrumaAltaProps(),
  },
  bruma_alta_tavern_2f: {
    id: 'bruma_alta_tavern_2f',
    name: names.bruma_alta_tavern_2f,
    subtitle: 'Varanda Interna, Cabines VIP & Alaúde',
    floorId: 'grounds',
    zoneLabel: 'Vila de Bruma-Alta • 2º Andar',
    ambientTheme: 'dormitory',
    size: BRUMA_TAVERN_2F_SIZE,
    spawnPoint: { x: 340, y: 200 },
    walls: buildTavern2fWalls(),
    portals: [
      portal('tavern_stairs_down', { x: 372, y: 268, width: 64, height: 48 }, 'bruma_alta_valley', { x: -120, y: -510 }),
    ],
    props: buildTavern2fProps(),
  },
}
