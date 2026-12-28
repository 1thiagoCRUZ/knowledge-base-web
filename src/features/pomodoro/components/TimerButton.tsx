import { TimerIcon } from '@phosphor-icons/react'
import { clock } from '../phases'
import { useTimer } from '../timer'
import { TimerFace } from './TimerFace'
import s from './pomodoro.module.css'

export function TimerButton() {
  const t = useTimer()
  return (
    <>
      <button type="button" className={s.fab} popoverTarget="pomodoro" aria-label="Abrir Pomodoro">
        <TimerIcon size={20} />{t.running && <span className="num">{clock(t.left)}</span>}
      </button>
      <div id="pomodoro" popover="auto" className={s.pop}><TimerFace /></div>
    </>
  )
}
