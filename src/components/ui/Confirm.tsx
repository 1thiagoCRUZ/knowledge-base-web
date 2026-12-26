import { useRef, type ReactNode } from 'react'

interface Props { label: ReactNode; question: string; confirm: string; onConfirm: () => void; className?: string; title?: string }

/** Botão de ação destrutiva com confirmação em <dialog> nativo. */
export function ConfirmButton({ label, question, confirm, onConfirm, className = 'btn', title }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className={className} title={title} aria-label={title} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref}>
        <p>{question}</p>
        <div className="row end">
          <button type="button" className="btn" onClick={() => ref.current?.close()}>Cancelar</button>
          <button type="button" className="btn danger" onClick={() => { ref.current?.close(); onConfirm() }}>{confirm}</button>
        </div>
      </dialog>
    </>
  )
}
