import { describe, expect, it } from 'vitest'
import {
  ACADEMY_HOUSES,
  createDefaultWizardAppearance,
  evaluateSortingHatAnswers,
  SORTING_HAT_QUESTIONS,
} from '../character/HouseSystem'
import { WorldManager } from '../world/WorldManager'

describe('Sistema de Casas e Cerimônia do Chapéu Seletor', () => {
  it('seleciona Casa Ignisval ao responder consistentemente opções de coragem/fogo', () => {
    expect(SORTING_HAT_QUESTIONS).toHaveLength(5)
    const verdict = evaluateSortingHatAnswers([0, 0, 0, 0, 0])
    expect(verdict.houseId).toBe('ignisval')
    expect(verdict.isCloseTie).toBe(false)
    expect(verdict.scores.ignisval).toBe(10)
    expect(verdict.hatSpeech).toContain(ACADEMY_HOUSES.ignisval.name)
  })

  it('seleciona Casa Aethelgard ao responder consistentemente opções de sabedoria/estudo', () => {
    const verdict = evaluateSortingHatAnswers([1, 1, 1, 1, 1])
    expect(verdict.houseId).toBe('aethelgard')
    expect(verdict.isCloseTie).toBe(false)
    expect(verdict.scores.aethelgard).toBe(10)
    expect(verdict.hatSpeech).toContain(ACADEMY_HOUSES.aethelgard.name)
  })

  it('ativa isCloseTie e preenche runnerUpHouseId distinto em cenário de empate próximo', () => {
    const verdict = evaluateSortingHatAnswers([0, 1, 0, 1, 3])
    expect(verdict.isCloseTie).toBe(true)
    expect(verdict.runnerUpHouseId).not.toBe(verdict.houseId)
    expect(Math.abs(verdict.scores[verdict.houseId] - verdict.scores[verdict.runnerUpHouseId])).toBeLessThanOrEqual(1)
  })

  it('applyCharacterProfile aplica nome, aparência e Casa no wizard.appearance', () => {
    const world = new WorldManager('central_courtyard')
    expect(world.wizard.appearance).toEqual(createDefaultWizardAppearance())

    world.applyCharacterProfile({
      studentName: '  Lyra Solis  ',
      skinToneId: 'olive',
      hairStyleId: 'long_flowing',
      hairColorId: 'auburn',
      houseId: 'viperion',
    })

    expect(world.wizard.appearance).toEqual({
      studentName: 'Lyra Solis',
      skinToneId: 'olive',
      hairStyleId: 'long_flowing',
      hairColorId: 'auburn',
      houseId: 'viperion',
    })
  })
})
