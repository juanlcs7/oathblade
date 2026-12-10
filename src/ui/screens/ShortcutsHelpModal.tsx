import { useLayoutEffect, useRef } from 'react'
import { KEYBOARD_SHORTCUT_GROUPS } from '../../core/input/KeybindingsConfig'

export function ShortcutsHelpModal({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="interaction-dialog training-dialog shortcuts-dialog"
      aria-labelledby="shortcuts-help-title"
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
    >
      <header className="training-header">
        <div>
          <h2 id="shortcuts-help-title">Guia de Atalhos do Castelo</h2>
          <p className="fast-travel-subtitle">
            Pressione a tecla do painel novamente ou Esc para fechar rapidamente.
          </p>
        </div>
        <button type="button" autoFocus onClick={onClose}>
          Fechar
        </button>
      </header>

      <div className="shortcuts-groups">
        {KEYBOARD_SHORTCUT_GROUPS.map(group => (
          <section key={group.id} className="shortcuts-group">
            <h3>{group.title}</h3>
            <ul className="shortcuts-list">
              {group.items.map(item => (
                <li key={item.keys} className="shortcuts-row">
                  <kbd className="keycap-badge">{item.keys}</kbd>
                  <div className="shortcuts-row-text">
                    <strong>{item.label}</strong>
                    <span>{item.description}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </dialog>
  )
}
