import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ACADEMY_HOUSES,
  evaluateSortingHatAnswers,
  HAIR_COLOR_OPTIONS,
  HAIR_STYLE_OPTIONS,
  SKIN_TONE_OPTIONS,
  SORTING_HAT_QUESTIONS,
  type AcademyHouseId,
  type WizardAppearance,
} from '../../core/character/HouseSystem'
import {
  getWizardSpriteFrame,
  WIZARD_SPRITE_HEIGHT,
  WIZARD_SPRITE_WIDTH,
} from '../../render/sprites/PixelSpriteAtlas'

type CreationStep = 'appearance' | 'quiz' | 'verdict'

function WizardSpritePreview({
  appearance,
  primaryColor,
}: {
  appearance: WizardAppearance
  primaryColor: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scale = 4
  const width = WIZARD_SPRITE_WIDTH * scale
  const height = WIZARD_SPRITE_HEIGHT * scale

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let frame = 0
    const render = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.imageSmoothingEnabled = false
      const sprite = getWizardSpriteFrame('idle', frame, primaryColor, appearance)
      if (sprite) {
        ctx.drawImage(sprite, 0, 0, width, height)
      }
    }
    render()
    const timer = window.setInterval(() => {
      frame = (frame + 1) % 2
      render()
    }, 380)
    return () => window.clearInterval(timer)
  }, [appearance, primaryColor, width, height])

  return (
    <div className="creation-preview-box">
      <canvas ref={canvasRef} width={width} height={height} style={{ width, height }} aria-label="Prévia do bruxo" />
    </div>
  )
}

export function CharacterCreationModal({
  initialAppearance,
  wandPrimaryColor,
  onComplete,
  onCancel,
}: {
  initialAppearance: WizardAppearance
  wandPrimaryColor: string
  onComplete: (appearance: WizardAppearance) => void
  onCancel?: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState<CreationStep>('appearance')
  const [draft, setDraft] = useState<WizardAppearance>({ ...initialAppearance })
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [chosenHouse, setChosenHouse] = useState<AcademyHouseId>(initialAppearance.houseId)

  useLayoutEffect(() => {
    const dialog = dialogRef.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const verdict = step === 'verdict' ? evaluateSortingHatAnswers(answers) : null
  const activeHouse = ACADEMY_HOUSES[step === 'verdict' ? chosenHouse : draft.houseId]

  function handleAnswer(optionIndex: number) {
    const nextAnswers = [...answers, optionIndex]
    setAnswers(nextAnswers)
    if (questionIndex + 1 < SORTING_HAT_QUESTIONS.length) {
      setQuestionIndex(questionIndex + 1)
    } else {
      const result = evaluateSortingHatAnswers(nextAnswers)
      setChosenHouse(result.houseId)
      setDraft(prev => ({ ...prev, houseId: result.houseId }))
      setStep('verdict')
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="interaction-dialog training-dialog creation-dialog"
      aria-labelledby="creation-title"
      onCancel={event => {
        event.preventDefault()
        if (onCancel) onCancel()
      }}
    >
      <header className="training-header">
        <div>
          <h2 id="creation-title">
            {step === 'appearance'
              ? 'Criar Bruxo'
              : step === 'quiz'
                ? 'Cerimônia do Chapéu Seletor'
                : 'Veredito do Chapéu Seletor'}
          </h2>
          <p className="fast-travel-subtitle">
            {step === 'appearance'
              ? 'Etapa 1 de 3 · Personalize seu nome e visual pixel-art'
              : step === 'quiz'
                ? `Etapa 2 de 3 · Pergunta ${questionIndex + 1} de ${SORTING_HAT_QUESTIONS.length}`
                : 'Etapa 3 de 3 · Sua Casa na Academia Oathblade'}
          </p>
        </div>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Fechar
          </button>
        )}
      </header>

      <div className="training-grid creation-body">
        {step === 'appearance' && (
          <>
            <div className="creation-preview-col">
              <WizardSpritePreview appearance={draft} primaryColor={wandPrimaryColor} />
              <label className="creation-name-field">
                <span>Nome do Estudante</span>
                <input
                  type="text"
                  maxLength={24}
                  value={draft.studentName}
                  placeholder="Aprendiz"
                  onChange={e => setDraft(prev => ({ ...prev, studentName: e.target.value }))}
                />
              </label>
            </div>

            <div className="creation-options-col">
              <fieldset className="creation-fieldset">
                <legend>Tom de Pele</legend>
                <div className="creation-swatch-row">
                  {SKIN_TONE_OPTIONS.map(tone => (
                    <button
                      key={tone.id}
                      type="button"
                      className="creation-swatch-btn"
                      aria-pressed={draft.skinToneId === tone.id}
                      onClick={() => setDraft(prev => ({ ...prev, skinToneId: tone.id }))}
                    >
                      <span className="creation-swatch-dot" style={{ backgroundColor: tone.hex }} />
                      {tone.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="creation-fieldset">
                <legend>Estilo de Cabelo</legend>
                <div className="creation-swatch-row">
                  {HAIR_STYLE_OPTIONS.map(style => (
                    <button
                      key={style.id}
                      type="button"
                      className="creation-swatch-btn"
                      aria-pressed={draft.hairStyleId === style.id}
                      onClick={() => setDraft(prev => ({ ...prev, hairStyleId: style.id }))}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="creation-fieldset">
                <legend>Cor do Cabelo</legend>
                <div className="creation-swatch-row">
                  {HAIR_COLOR_OPTIONS.map(color => (
                    <button
                      key={color.id}
                      type="button"
                      className="creation-swatch-btn"
                      aria-pressed={draft.hairColorId === color.id}
                      onClick={() => setDraft(prev => ({ ...prev, hairColorId: color.id }))}
                    >
                      <span className="creation-swatch-dot" style={{ backgroundColor: color.hex }} />
                      {color.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="creation-footer">
              <button
                type="button"
                className="creation-primary-btn"
                onClick={() => {
                  setAnswers([])
                  setQuestionIndex(0)
                  setStep('quiz')
                }}
              >
                Seguir para o Chapéu Seletor
              </button>
            </div>
          </>
        )}

        {step === 'quiz' && (
          <div className="creation-quiz-panel">
            <div className="sorting-hat-emblem" aria-hidden="true">
              🎩
            </div>
            <p className="sorting-hat-question">
              “{SORTING_HAT_QUESTIONS[questionIndex].prompt}”
            </p>
            <div className="sorting-hat-options">
              {SORTING_HAT_QUESTIONS[questionIndex].options.map((option, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="sorting-hat-option-btn"
                  onClick={() => handleAnswer(idx)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'verdict' && verdict && (
          <div className="creation-verdict-panel">
            <div
              className="verdict-house-card"
              style={{
                borderColor: activeHouse.primaryColor,
                boxShadow: `inset 0 0 0 2px ${activeHouse.secondaryColor}44`,
              }}
            >
              <WizardSpritePreview
                appearance={{ ...draft, houseId: chosenHouse }}
                primaryColor={wandPrimaryColor}
              />
              <div className="verdict-house-info">
                <span
                  className="verdict-crest"
                  style={{ backgroundColor: activeHouse.primaryColor, color: '#fff' }}
                >
                  {activeHouse.emblem}
                </span>
                <h3>{activeHouse.name}</h3>
                <small>{activeHouse.trait}</small>
                <p className="verdict-motto">“{activeHouse.motto}”</p>
              </div>
            </div>

            <blockquote className="sorting-hat-speech">
              “{verdict.hatSpeech}”
            </blockquote>

            {verdict.isCloseTie && (
              <div className="verdict-tie-choice">
                <p>O Chapéu hesitou entre duas Casas — escolha onde deseja ingressar:</p>
                <div className="verdict-tie-buttons">
                  {[verdict.houseId, verdict.runnerUpHouseId].map(houseId => {
                    const h = ACADEMY_HOUSES[houseId]
                    return (
                      <button
                        key={houseId}
                        type="button"
                        aria-pressed={chosenHouse === houseId}
                        style={{ borderColor: h.primaryColor }}
                        onClick={() => {
                          setChosenHouse(houseId)
                          setDraft(prev => ({ ...prev, houseId }))
                        }}
                      >
                        {h.name} ({h.emblem})
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <button
              type="button"
              className="creation-primary-btn"
              onClick={() =>
                onComplete({
                  ...draft,
                  studentName: draft.studentName.trim() || 'Aprendiz',
                  houseId: chosenHouse,
                })
              }
            >
              Entrar no Castelo
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
