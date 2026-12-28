import { PauseIcon, PlayIcon, ArrowCounterClockwiseIcon, SkipForwardIcon } from '@phosphor-icons/react'
import { clock, PHASE_LABEL, type Phase } from '../phases'
import { useTimer } from '../timer'
import s from './pomodoro.module.css'

export function TimerFace() {
  const t = useTimer()
  return (
    <div className={s.face}>
      <div className="segmented">
        {(Object.keys(PHASE_LABEL) as Phase[]).map((p) => (
          <button key={p} type="button" aria-pressed={t.state.phase === p} onClick={() => t.choose(p)}>{PHASE_LABEL[p]}</button>
        ))}
      </div>
      <p className={s.clock} role="timer">{clock(t.left)}</p>
      <progress max={t.total} value={t.total - t.left} aria-label="Tempo decorrido" />
      <p className="small muted">{t.state.target.label ?? 'Sem tópico ligado'} · {t.state.focuses} focos seguidos</p>
      <div className="row">
        <button type="button" className="btn icon" aria-label="Zerar" onClick={t.reset}><ArrowCounterClockwiseIcon size={18} /></button>
        <button type="button" className={`btn primary ${s.play}`} aria-label={t.running ? 'Pausar' : 'Começar'} onClick={() => (t.running ? t.pause() : t.start())}>
          {t.running ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
        </button>
        <button type="button" className="btn icon" aria-label="Pular" onClick={t.skip}><SkipForwardIcon size={18} /></button>
      </div>
    </div>
  )
}
