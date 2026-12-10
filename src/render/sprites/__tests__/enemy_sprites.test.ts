import { describe, expect, it } from 'vitest'
import { createRivalDuelist } from '../../../core/ai/DuelistAI'
import { RANKED_DUELISTS } from '../../../core/ai/RankedDuelistCatalog'
import { createFirstBoss } from '../../../core/bosses/BossAI'
import { createMirrorOathOpponent } from '../../../core/quests/SecretTrialSystem'
import {
  BOSS_SPRITE_HEIGHT,
  BOSS_SPRITE_MATRICES,
  BOSS_SPRITE_WIDTH,
  getBossSpriteFrame,
  getEnemyMatrixDimensions,
  getRivalSpriteFrame,
  getTrainingDummySprite,
  resolveBossAnimState,
  resolveRivalSpritePalette,
  type BossAnimState,
} from '../EnemySpriteAtlas'

describe('EnemySpriteAtlas', () => {
  it('resolveBossAnimState alterna entre idle, telegraph e enraged', () => {
    const boss = createFirstBoss()
    expect(resolveBossAnimState(boss)).toBe('idle')

    boss.telegraphRemaining = 0.75
    expect(resolveBossAnimState(boss)).toBe('telegraph')

    boss.enraged = true
    expect(resolveBossAnimState(boss)).toBe('enraged')

    boss.telegraphRemaining = 0
    expect(resolveBossAnimState(boss)).toBe('enraged')
  })

  it('resolveRivalSpritePalette retorna paleta espectral para Vesper e paletas distintas por arquétipo ranqueado', () => {
    const vesper = createMirrorOathOpponent({ x: 0, y: 0 })
    const vesperPalette = resolveRivalSpritePalette(vesper)
    expect(vesperPalette).toEqual({
      cloakMain: '#065f46',
      cloakTrim: '#10b981',
      accentColor: '#fde047',
    })

    const lyra = createRivalDuelist(RANKED_DUELISTS[0], { x: 0, y: 0 })
    const lyraPalette = resolveRivalSpritePalette(lyra)
    expect(lyraPalette).toEqual({
      cloakMain: '#7f1d1d',
      cloakTrim: '#450a0a',
      accentColor: '#fbbf24',
    })

    const selene = createRivalDuelist(RANKED_DUELISTS[3], { x: 0, y: 0 })
    const selenePalette = resolveRivalSpritePalette(selene)
    expect(selenePalette).toEqual({
      cloakMain: '#1e3a8a',
      cloakTrim: '#172554',
      accentColor: '#38bdf8',
    })

    expect(vesperPalette).not.toEqual(lyraPalette)
    expect(selenePalette).not.toEqual(lyraPalette)
    expect(selenePalette).not.toEqual(vesperPalette)
  })

  it('getEnemyMatrixDimensions confirma 20x24 para dummy e 32x36 para boss com nonEmptyPixels > 120', () => {
    const dummyDims = getEnemyMatrixDimensions('dummy')
    expect(dummyDims.width).toBe(20)
    expect(dummyDims.height).toBe(24)
    expect(dummyDims.nonEmptyPixels).toBeGreaterThan(120)

    const bossDims = getEnemyMatrixDimensions('boss')
    expect(bossDims.width).toBe(32)
    expect(bossDims.height).toBe(36)
    expect(bossDims.nonEmptyPixels).toBeGreaterThan(120)

    for (const state of ['idle', 'telegraph', 'enraged'] as BossAnimState[]) {
      const frames = BOSS_SPRITE_MATRICES[state]
      expect(frames).toHaveLength(2)
      for (const frame of frames) {
        expect(frame).toHaveLength(BOSS_SPRITE_HEIGHT)
        for (const row of frame) {
          expect(row).toHaveLength(BOSS_SPRITE_WIDTH)
        }
      }
    }
  })

  it('retorna null de forma segura sem document no ambiente Node/Vitest', () => {
    expect(() => getTrainingDummySprite('standard')).not.toThrow()
    expect(getTrainingDummySprite('standard')).toBeNull()
    expect(getTrainingDummySprite('armored')).toBeNull()
    expect(
      getRivalSpriteFrame('idle', 0, {
        cloakMain: '#7f1d1d',
        cloakTrim: '#450a0a',
        accentColor: '#fbbf24',
      }),
    ).toBeNull()
    expect(getBossSpriteFrame('idle', 0)).toBeNull()
  })
})
