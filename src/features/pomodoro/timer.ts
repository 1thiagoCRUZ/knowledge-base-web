import { createContext, useContext } from 'react'
import type { Phase } from './phases'

export interface TimerState {
  phase: Phase
  /** Momento em que termina; null quando parado. */
  endsAt: number | null
  remaining: number | null
  startedAt: string | null
  focuses: number
  target: { topicId?: number; articleId?: number; label?: string }
}
export interface Timer {
  state: TimerState
  left: number
  total: number
  running: boolean
  start: (target?: TimerState['target']) => void
  pause: () => void
  reset: () => void
  skip: () => void
  choose: (phase: Phase) => void
}
export const TimerContext = createContext<Timer | null>(null)
export const useTimer = () => {
  const timer = useContext(TimerContext)
  if (!timer) throw new Error('useTimer precisa do TimerProvider')
  return timer
}
