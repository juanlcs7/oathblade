export type AcademyHouseId = 'ignisval' | 'aethelgard' | 'viperion' | 'terravale'
export type SkinToneId = 'fair' | 'warm' | 'olive' | 'tan' | 'brown' | 'deep'
export type HairStyleId =
  | 'short_messy'
  | 'long_flowing'
  | 'side_braid'
  | 'side_part'
  | 'tied_bun'
  | 'asym_fringe'
  | 'curly_volume'
  | 'styled_buzz'
export type HairColorId =
  | 'black'
  | 'chestnut'
  | 'auburn'
  | 'blonde'
  | 'silver'
  | 'midnight_blue'
  | 'emerald_green'
  | 'burgundy'

export interface AcademyHouseDefinition {
  id: AcademyHouseId
  name: string
  emblem: string
  primaryColor: string
  secondaryColor: string
  trait: string
  dormitoryRoomId: string
  motto: string
}

export interface WizardAppearance {
  studentName: string
  skinToneId: SkinToneId
  hairStyleId: HairStyleId
  hairColorId: HairColorId
  houseId: AcademyHouseId
}

export interface SortingHatOption {
  label: string
  primaryHouse: AcademyHouseId
  secondaryHouse: AcademyHouseId
}

export interface SortingHatQuestion {
  id: string
  prompt: string
  options: [SortingHatOption, SortingHatOption, SortingHatOption, SortingHatOption]
}

export interface SortingHatVerdict {
  houseId: AcademyHouseId
  scores: Record<AcademyHouseId, number>
  isCloseTie: boolean
  runnerUpHouseId: AcademyHouseId
  hatSpeech: string
}

export const ACADEMY_HOUSE_IDS: readonly AcademyHouseId[] = [
  'ignisval',
  'aethelgard',
  'viperion',
  'terravale',
]

export const ACADEMY_HOUSES: Record<AcademyHouseId, AcademyHouseDefinition> = {
  ignisval: {
    id: 'ignisval',
    name: 'Casa Ignisval',
    emblem: 'Leão Solar',
    primaryColor: '#b91c1c',
    secondaryColor: '#f59e0b',
    trait: 'Coragem & Ousadia',
    dormitoryRoomId: 'dormitory_ignisval',
    motto: 'Onde há chama, há caminho.',
  },
  aethelgard: {
    id: 'aethelgard',
    name: 'Casa Aethelgard',
    emblem: 'Águia Astral',
    primaryColor: '#1d4ed8',
    secondaryColor: '#cbd5e1',
    trait: 'Sabedoria & Perspicácia',
    dormitoryRoomId: 'dormitory_aethelgard',
    motto: 'A mente afiada vence antes do primeiro feitiço.',
  },
  viperion: {
    id: 'viperion',
    name: 'Casa Viperion',
    emblem: 'Serpente Esmeralda',
    primaryColor: '#047857',
    secondaryColor: '#94a3b8',
    trait: 'Ambição & Astúcia',
    dormitoryRoomId: 'dormitory_viperion',
    motto: 'Domine a magia e molde o próprio destino.',
  },
  terravale: {
    id: 'terravale',
    name: 'Casa Terravale',
    emblem: 'Texugo de Âmbar',
    primaryColor: '#d97706',
    secondaryColor: '#27272a',
    trait: 'Lealdade & Perseverança',
    dormitoryRoomId: 'dormitory_terravale',
    motto: 'Inabaláveis como a pedra antiga.',
  },
}

export const SKIN_TONE_OPTIONS: ReadonlyArray<{ id: SkinToneId; label: string; hex: string }> = [
  { id: 'fair', label: 'Clara', hex: '#f8d5b8' },
  { id: 'warm', label: 'Dourada', hex: '#f1c27d' },
  { id: 'olive', label: 'Oliva', hex: '#d4a373' },
  { id: 'tan', label: 'Bronzeada', hex: '#bc8458' },
  { id: 'brown', label: 'Castanha', hex: '#a16b47' },
  { id: 'deep', label: 'Escura', hex: '#6b4226' },
]

export const HAIR_STYLE_OPTIONS: ReadonlyArray<{ id: HairStyleId; label: string }> = [
  { id: 'short_messy', label: 'Curto Despojado' },
  { id: 'side_part', label: 'Risca Lateral' },
  { id: 'long_flowing', label: 'Longo Solto' },
  { id: 'tied_bun', label: 'Coque Preso' },
  { id: 'side_braid', label: 'Trança Lateral' },
  { id: 'asym_fringe', label: 'Franja Assimétrica' },
  { id: 'curly_volume', label: 'Cacheado Volumoso' },
  { id: 'styled_buzz', label: 'Raspado Estilizado' },
]

export const HAIR_COLOR_OPTIONS: ReadonlyArray<{ id: HairColorId; label: string; hex: string }> = [
  { id: 'black', label: 'Preto', hex: '#1e1b18' },
  { id: 'chestnut', label: 'Castanho', hex: '#5c3a21' },
  { id: 'auburn', label: 'Ruivo', hex: '#9a3412' },
  { id: 'blonde', label: 'Loiro', hex: '#d9a441' },
  { id: 'silver', label: 'Prateado', hex: '#cbd5e1' },
  { id: 'midnight_blue', label: 'Azul Meia-Noite', hex: '#1e3a8a' },
  { id: 'emerald_green', label: 'Verde Esmeralda', hex: '#065f46' },
  { id: 'burgundy', label: 'Borgonha', hex: '#881337' },
]

export function isValidSkinToneId(value: unknown): value is SkinToneId {
  return typeof value === 'string' && SKIN_TONE_OPTIONS.some(o => o.id === value)
}

export function isValidHairStyleId(value: unknown): value is HairStyleId {
  return typeof value === 'string' && HAIR_STYLE_OPTIONS.some(o => o.id === value)
}

export function isValidHairColorId(value: unknown): value is HairColorId {
  return typeof value === 'string' && HAIR_COLOR_OPTIONS.some(o => o.id === value)
}

export function normalizeWizardAppearance(raw?: Partial<WizardAppearance> | null): WizardAppearance {
  const defaults = createDefaultWizardAppearance()
  if (!raw || typeof raw !== 'object') return defaults
  return {
    studentName:
      typeof raw.studentName === 'string' && raw.studentName.trim().length > 0
        ? raw.studentName.trim().slice(0, 24)
        : defaults.studentName,
    skinToneId: isValidSkinToneId(raw.skinToneId) ? raw.skinToneId : defaults.skinToneId,
    hairStyleId: isValidHairStyleId(raw.hairStyleId) ? raw.hairStyleId : defaults.hairStyleId,
    hairColorId: isValidHairColorId(raw.hairColorId) ? raw.hairColorId : defaults.hairColorId,
    houseId:
      typeof raw.houseId === 'string' && ACADEMY_HOUSE_IDS.includes(raw.houseId as AcademyHouseId)
        ? (raw.houseId as AcademyHouseId)
        : defaults.houseId,
  }
}

export function getSkinToneHex(id: SkinToneId): string {
  return SKIN_TONE_OPTIONS.find(o => o.id === id)?.hex ?? '#f1c27d'
}

export function getHairColorHex(id: HairColorId): string {
  return HAIR_COLOR_OPTIONS.find(o => o.id === id)?.hex ?? '#1e1b18'
}

export const SORTING_HAT_QUESTIONS: readonly SortingHatQuestion[] = [
  {
    id: 'q_duel_opening',
    prompt: 'Um duelista veterano ergue a varinha no Clube de Duelos. Qual é o seu primeiro instinto?',
    options: [
      { label: 'Avançar com Ignis e encarar o choque de frente.', primaryHouse: 'ignisval', secondaryHouse: 'terravale' },
      { label: 'Ler o padrão do oponente e preparar o contra-feitiço exato.', primaryHouse: 'aethelgard', secondaryHouse: 'viperion' },
      { label: 'Explorar uma brecha no terreno para virar o duelo a meu favor.', primaryHouse: 'viperion', secondaryHouse: 'ignisval' },
      { label: 'Erguer o Protego com firmeza e proteger quem estiver atrás.', primaryHouse: 'terravale', secondaryHouse: 'aethelgard' },
    ],
  },
  {
    id: 'q_secret_door',
    prompt: 'Você descobre uma parede rúnica selada no Pátio Central. O que mais chama sua atenção?',
    options: [
      { label: 'O desafio desconhecido que pode estar à espreita lá dentro.', primaryHouse: 'ignisval', secondaryHouse: 'viperion' },
      { label: 'O enigma histórico gravado nas runas antigas dos Fundadores.', primaryHouse: 'aethelgard', secondaryHouse: 'terravale' },
      { label: 'O artefato raro ou poder oculto que poucos terão coragem de reivindicar.', primaryHouse: 'viperion', secondaryHouse: 'aethelgard' },
      { label: 'A chance de compartilhar a descoberta com a Academia inteira.', primaryHouse: 'terravale', secondaryHouse: 'ignisval' },
    ],
  },
  {
    id: 'q_wand_core',
    prompt: 'Na Oficina do Artesão, qual núcleo de varinha ressoa mais forte com a sua magia?',
    options: [
      { label: 'Pena de Fênix — ardente, ousada e capaz de grandes viradas.', primaryHouse: 'ignisval', secondaryHouse: 'aethelgard' },
      { label: 'Cristal Astral — preciso, cristalino e voltado à maestria arcana.', primaryHouse: 'aethelgard', secondaryHouse: 'viperion' },
      { label: 'Escama de Serpente Antiga — sutil, potente e ambiciosa.', primaryHouse: 'viperion', secondaryHouse: 'ignisval' },
      { label: 'Âmbar de Carvalho — estável, fiel e resistente a qualquer tempestade.', primaryHouse: 'terravale', secondaryHouse: 'aethelgard' },
    ],
  },
  {
    id: 'q_guardian_trial',
    prompt: 'Antes de enfrentar o Guardião das Runas Antigas, como você se prepara?',
    options: [
      { label: 'Confio nos meus reflexos de Parry e entro na arena sem hesitar.', primaryHouse: 'ignisval', secondaryHouse: 'terravale' },
      { label: 'Estudo o Grimório na Biblioteca até montar a sinergia perfeita.', primaryHouse: 'aethelgard', secondaryHouse: 'viperion' },
      { label: 'Refino minha varinha ao limite para garantir supremacia absoluta.', primaryHouse: 'viperion', secondaryHouse: 'terravale' },
      { label: 'Treino com paciência todos os dias até dominar cada fundamento.', primaryHouse: 'terravale', secondaryHouse: 'ignisval' },
    ],
  },
  {
    id: 'q_legacy',
    prompt: 'Como você deseja que seu nome seja lembrado nos salões de Oathblade?',
    options: [
      { label: 'Como alguém que nunca recuou diante do impossível.', primaryHouse: 'ignisval', secondaryHouse: 'viperion' },
      { label: 'Como o maior estudioso e arquiteto de feitiços da era.', primaryHouse: 'aethelgard', secondaryHouse: 'terravale' },
      { label: 'Como o campeão incontestável que alcançou o topo do Castelo.', primaryHouse: 'viperion', secondaryHouse: 'aethelgard' },
      { label: 'Como o guardião leal em quem todos sempre puderam confiar.', primaryHouse: 'terravale', secondaryHouse: 'ignisval' },
    ],
  },
]

export function createDefaultWizardAppearance(): WizardAppearance {
  return {
    studentName: 'Aprendiz',
    skinToneId: 'warm',
    hairStyleId: 'short_messy',
    hairColorId: 'black',
    houseId: 'ignisval',
  }
}

export function evaluateSortingHatAnswers(answerIndices: number[]): SortingHatVerdict {
  const scores: Record<AcademyHouseId, number> = {
    ignisval: 0,
    aethelgard: 0,
    viperion: 0,
    terravale: 0,
  }

  for (let i = 0; i < SORTING_HAT_QUESTIONS.length; i++) {
    const idx = answerIndices[i]
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) continue
    const option = SORTING_HAT_QUESTIONS[i].options[idx]
    scores[option.primaryHouse] += 2
    scores[option.secondaryHouse] += 1
  }

  const ranked = [...ACADEMY_HOUSE_IDS].sort((a, b) => scores[b] - scores[a])
  const houseId = ranked[0]
  const runnerUpHouseId = ranked[1]
  const isCloseTie = scores[houseId] - scores[runnerUpHouseId] <= 1

  const topHouse = ACADEMY_HOUSES[houseId]
  const secondHouse = ACADEMY_HOUSES[runnerUpHouseId]

  const hatSpeech = isCloseTie
    ? `Hmm... difícil, muito difícil! Vejo tanto ${topHouse.trait.toLowerCase()} quanto ${secondHouse.trait.toLowerCase()} em você. Eu inclino para ${topHouse.name}, mas ${secondHouse.name} também o acolheria bem — a escolha final pode ser sua!`
    : `Ah, sem a menor dúvida! Há ${topHouse.trait.toLowerCase()} pulsando em sua varinha. Seu lugar é na ${topHouse.name}!`

  return {
    houseId,
    scores,
    isCloseTie,
    runnerUpHouseId,
    hatSpeech,
  }
}
