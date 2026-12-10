import { useLayoutEffect, useRef, useState } from 'react'

function formatSavedAt(iso: string | null): string {
  if (!iso) return 'Ainda não salvo nesta sessão'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('pt-BR')
}

export function SaveManagerModal({
  savedAtIso,
  roomName,
  combatPower,
  onSaveNow,
  onExportJson,
  onImportJson,
  onOpenCharacterCreation,
  onResetProgress,
  onClose,
}: {
  savedAtIso: string | null
  roomName: string
  combatPower: number
  onSaveNow: () => void
  onExportJson: () => string
  onImportJson: (rawJson: string) => { ok: boolean; error?: string }
  onOpenCharacterCreation: () => void
  onResetProgress: () => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [exportedJson, setExportedJson] = useState('')
  const [importText, setImportText] = useState('')
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [confirmingReset, setConfirmingReset] = useState(false)

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function handleSaveNow() {
    onSaveNow()
    setConfirmingReset(false)
    setFeedback({ kind: 'success', text: 'Progresso salvo no armazenamento local.' })
  }

  function handleExport() {
    const json = onExportJson()
    setExportedJson(json)
    setConfirmingReset(false)
    try {
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'oathblade-save-v1.json'
      anchor.click()
      URL.revokeObjectURL(url)
    } catch {
      // Fallback: user can copy directly from the textarea below.
    }
    setFeedback({ kind: 'success', text: 'Backup JSON gerado abaixo.' })
  }

  function handleImport() {
    const result = onImportJson(importText)
    setConfirmingReset(false)
    if (result.ok) {
      setImportText('')
      setFeedback({ kind: 'success', text: 'Save importado e aplicado com sucesso!' })
    } else {
      setFeedback({ kind: 'error', text: result.error ?? 'Falha ao importar JSON.' })
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportText(reader.result)
        setFeedback({ kind: 'success', text: 'Arquivo carregado. Clique em "Importar JSON" para aplicar.' })
      }
    }
    reader.readAsText(file)
  }

  return (
    <dialog
      ref={ref}
      className="interaction-dialog training-dialog save-dialog"
      aria-labelledby="save-modal-title"
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
    >
      <header className="training-header">
        <div>
          <h2 id="save-modal-title">Gerenciar Save</h2>
          <p className="fast-travel-subtitle">Save local versionado (v1)</p>
        </div>
        <button type="button" autoFocus onClick={onClose}>
          Fechar
        </button>
      </header>
      <div className="training-grid save-grid">
        <section className="training-card save-summary-card">
          <h3>Estado Atual</h3>
          <dl className="save-stats-list">
            <div>
              <dt>Último salvamento</dt>
              <dd>{formatSavedAt(savedAtIso)}</dd>
            </div>
            <div>
              <dt>Sala atual</dt>
              <dd>{roomName}</dd>
            </div>
            <div>
              <dt>PC Atual</dt>
              <dd>{combatPower}</dd>
            </div>
          </dl>
          <div className="save-actions-stack">
            <button type="button" onClick={handleSaveNow}>
              Salvar Agora
            </button>
            <button type="button" onClick={onOpenCharacterCreation}>
              Chapéu / Visual
            </button>
            <button type="button" onClick={handleExport}>
              Exportar Backup JSON
            </button>
          </div>
          {exportedJson && (
            <label className="save-json-field">
              <span>Backup JSON (copie se desejar):</span>
              <textarea readOnly rows={4} value={exportedJson} onFocus={e => e.currentTarget.select()} />
            </label>
          )}
        </section>

        <section className="training-card save-import-card">
          <h3>Importar Backup</h3>
          <label className="save-json-field">
            <span>Cole o JSON do backup ou escolha um arquivo:</span>
            <input type="file" accept=".json,application/json" onChange={handleFileChange} />
            <textarea
              rows={4}
              value={importText}
              placeholder='{"schemaVersion": 1, ...}'
              onChange={e => setImportText(e.target.value)}
            />
          </label>
          <button type="button" onClick={handleImport}>
            Importar JSON
          </button>

          <hr className="save-divider" />

          {!confirmingReset ? (
            <button
              type="button"
              className="save-reset-btn"
              onClick={() => setConfirmingReset(true)}
            >
              Resetar Progresso
            </button>
          ) : (
            <div className="save-reset-confirm">
              <p>Apagar o save local e reiniciar toda a jornada?</p>
              <div className="save-confirm-row">
                <button
                  type="button"
                  className="save-reset-confirm-btn"
                  onClick={() => {
                    onResetProgress()
                    setConfirmingReset(false)
                    setExportedJson('')
                    setFeedback({ kind: 'success', text: 'Progresso reiniciado.' })
                  }}
                >
                  Confirmar Reset
                </button>
                <button type="button" onClick={() => setConfirmingReset(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </section>

        {feedback && (
          <p
            role="status"
            className={feedback.kind === 'error' ? 'save-feedback save-feedback-error' : 'save-feedback save-feedback-ok'}
          >
            {feedback.text}
          </p>
        )}
      </div>
    </dialog>
  )
}
