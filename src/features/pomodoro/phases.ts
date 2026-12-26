export type Phase = 'focus' | 'short_break' | 'long_break'
export const PHASE_LABEL: Record<Phase, string> = { focus: 'Foco', short_break: 'Pausa curta', long_break: 'Pausa longa' }

interface Durations { focusMinutes: number; shortBreakMinutes: number; longBreakMinutes: number; cyclesUntilLongBreak: number }

export const secondsOf = (phase: Phase, s: Durations) =>
  60 * { focus: s.focusMinutes, short_break: s.shortBreakMinutes, long_break: s.longBreakMinutes }[phase]

/** Depois do foco vem pausa (longa a cada N focos); depois da pausa, foco. */
export const nextPhase = (phase: Phase, focusesDone: number, every: number): Phase =>
  phase !== 'focus' ? 'focus' : focusesDone % every === 0 ? 'long_break' : 'short_break'

export const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
