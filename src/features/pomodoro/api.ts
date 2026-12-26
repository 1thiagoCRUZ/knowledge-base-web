import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '../../lib/http'
import type { Page } from '../../types/api'
import type { Phase } from './phases'

export interface Settings {
  focusMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  cyclesUntilLongBreak: number
  autoStartBreaks: boolean
  autoStartFocus: boolean
  timezone: string
}
export interface Session { id: number; type: Phase; startedAt: string; durationSeconds: number; completed: boolean }
export interface PomodoroStats {
  today: { completedSessions: number; focusMinutes: number }
  total: { completedSessions: number; focusMinutes: number }
  daily: { date: string; focusMinutes: number }[]
}
export interface SessionInput {
  type: Phase
  startedAt: string
  endedAt: string
  plannedSeconds: number
  completed: boolean
  topicId?: number
  articleId?: number
}

const meta = { invalidates: [['pomodoro'], ['stats'], ['plans']] }

export const useSettings = () => useQuery({ queryKey: ['pomodoro', 'settings'], queryFn: () => api<Settings>('/pomodoro/settings') })
export const useSaveSettings = () =>
  useMutation({ mutationFn: (body: Partial<Settings>) => api<Settings>('/pomodoro/settings', 'PATCH', body), meta })
export const useSessions = () => useQuery({ queryKey: ['pomodoro', 'sessions'], queryFn: () => api<Page<Session>>('/pomodoro/sessions?limit=30') })
export const usePomodoroStats = () => useQuery({ queryKey: ['pomodoro', 'stats'], queryFn: () => api<PomodoroStats>('/pomodoro/stats?days=14') })
export const useLogSession = () => useMutation({ mutationFn: (body: SessionInput) => api<Session>('/pomodoro/sessions', 'POST', body), meta })
export const useDeleteSession = () => useMutation({ mutationFn: (id: number) => api<void>(`/pomodoro/sessions/${id}`, 'DELETE'), meta })
