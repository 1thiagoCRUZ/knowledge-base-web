import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { useBlocker } from 'react-router'

interface Props {
  dirty: boolean
  /** Marcado quando a saída é intencional (salvou ou descartou). */
  leavingRef: RefObject<boolean>
  /** Pedido de descarte pelo botão Cancelar. */
  confirming: boolean
  onStay: () => void
  onDiscard: () => void
}

/** Segura a navegação dentro do app enquanto há texto não salvo. */
export function UnsavedGuard({ dirty, leavingRef, confirming, onStay, onDiscard }: Props) {
  const blocker = useBlocker(useCallback(() => dirty && !leavingRef.current, [dirty, leavingRef]))
  const open = confirming || blocker.state === 'blocked'
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])

  function stay() {
    if (blocker.state === 'blocked') blocker.reset()
    onStay()
  }
  function discard() {
    if (blocker.state === 'blocked') {
      leavingRef.current = true
      blocker.proceed()
    } else onDiscard()
  }

  return (
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); stay() }}>
      <p>Há alterações não salvas. Descartar?</p>
      <div className="row end">
        <button type="button" className="btn" onClick={stay}>Continuar editando</button>
        <button type="button" className="btn danger" onClick={discard}>Descartar</button>
      </div>
    </dialog>
  )
}
