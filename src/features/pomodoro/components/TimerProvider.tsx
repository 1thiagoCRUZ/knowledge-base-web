import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { toast } from '../../../lib/toast'
import { useLogSession, useSettings } from '../api'
import { nextPhase, PHASE_LABEL, secondsOf, type Phase } from '../phases'
import { TimerContext, type TimerState } from '../timer'

const KEY = 'sb.timer'
const IDLE: TimerState = { phase: 'focus', endsAt: null, remaining: null, startedAt: null, focuses: 0, target: {} }
const DEFAULTS = { focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15, cyclesUntilLongBreak: 4, autoStartBreaks: false, autoStartFocus: false }
const load = (): TimerState => {
  try {
    return { ...IDLE, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<TimerState>) }
  } catch {
    return IDLE
  }
}

/** O timer guarda o horário de término, então sobrevive a recarregar a página. */
export function TimerProvider({ children }: { children: ReactNode }) {
  const settings = useSettings().data ?? DEFAULTS
  const { mutate: log } = useLogSession()
  const [state, setState] = useState(load)
  const [now, setNow] = useState(Date.now)
  const total = secondsOf(state.phase, settings)
  const left = state.endsAt ? Math.max(0, Math.ceil((state.endsAt - now) / 1000)) : (state.remaining ?? total)

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(state)), [state])

  const finish = useCallback((completed: boolean) => {
    const elapsed = total - (completed ? 0 : left)
    // Sessões de poucos segundos não entram no histórico.
    if (state.startedAt && (completed || elapsed >= 60)) {
      const ended = completed && state.endsAt ? new Date(state.endsAt) : new Date()
      log({
        type: state.phase, startedAt: state.startedAt, endedAt: ended.toISOString(), plannedSeconds: total, completed,
        ...(state.target.topicId && { topicId: state.target.topicId }),
        ...(state.target.articleId && { articleId: state.target.articleId }),
      })
    }
    const focuses = state.focuses + (state.phase === 'focus' && completed ? 1 : 0)
    const phase = nextPhase(state.phase, focuses, settings.cyclesUntilLongBreak)
    const auto = completed && (phase === 'focus' ? settings.autoStartFocus : settings.autoStartBreaks)
    setNow(Date.now())
    setState({
      ...IDLE, phase, focuses, target: state.target,
      ...(auto && { endsAt: Date.now() + secondsOf(phase, settings) * 1000, startedAt: new Date().toISOString() }),
    })
    if (completed) toast(`${PHASE_LABEL[state.phase]} concluído. Agora: ${PHASE_LABEL[phase].toLowerCase()}.`)
  }, [state, total, left, settings, log])

  useEffect(() => {
    if (!state.endsAt) return
    const tick = () => {
      setNow(Date.now())
      if (Date.now() >= state.endsAt!) finish(true)
    }
    const timer = setInterval(tick, 500)
    return () => clearInterval(timer)
  }, [state.endsAt, finish])

  const value = {
    state, left, total, running: state.endsAt !== null,
    start: (target?: TimerState['target']) => {
      setNow(Date.now())
      setState((s) => {
        const base = target ? { ...IDLE, focuses: s.focuses, target } : s
        const seconds = base.remaining ?? secondsOf(base.phase, settings)
        return { ...base, endsAt: Date.now() + seconds * 1000, remaining: null, startedAt: base.startedAt ?? new Date().toISOString() }
      })
    },
    pause: () => setState((s) => ({ ...s, endsAt: null, remaining: left })),
    reset: () => setState((s) => ({ ...s, endsAt: null, remaining: null, startedAt: null })),
    skip: () => finish(false),
    choose: (phase: Phase) => setState((s) => ({ ...IDLE, phase, focuses: s.focuses, target: s.target })),
  }
  return <TimerContext value={value}>{children}</TimerContext>
}
