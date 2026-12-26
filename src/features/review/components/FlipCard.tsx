import { useState } from 'react'
import s from './review.module.css'

/** Ficha de papel com frente e verso; clicar vira. */
export function FlipCard({ front, back, flipped, onFlip, big }: { front: string; back: string; flipped?: boolean; onFlip?: () => void; big?: boolean }) {
  const [own, setOwn] = useState(false)
  const shown = flipped ?? own
  return (
    <button type="button" className={big ? `${s.flip} ${s.big}` : s.flip} data-flipped={shown} onClick={onFlip ?? (() => setOwn(!own))}>
      <span className={s.inner}>
        <span className={s.face} aria-hidden={shown}><small>Pergunta</small><span>{front}</span><small>clique para virar</small></span>
        <span className={`${s.face} ${s.verso}`} aria-hidden={!shown}><small>Resposta</small><span>{back}</span><small>{front}</small></span>
      </span>
    </button>
  )
}
