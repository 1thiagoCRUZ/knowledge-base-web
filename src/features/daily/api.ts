import { useMutation, useQuery } from '@tanstack/react-query'
import { api, ApiError } from '../../lib/http'
import { NOTE_KEYS } from '../../lib/query'
import type { Note } from '../../types/api'

export const useMonth = (month: string) =>
  useQuery({ queryKey: ['daily', month], queryFn: () => api<{ date: string; id: number; title: string }[]>(`/daily?month=${month}`) })
/** A nota do dia, ou null quando ainda não existe. */
export const useDay = (date: string) =>
  useQuery({
    queryKey: ['daily', 'day', date],
    queryFn: () => api<Note>(`/daily/${date}`).catch((e: unknown) => {
      if (e instanceof ApiError && e.status === 404) return null
      throw e
    }),
  })
const meta = { invalidates: NOTE_KEYS }
export const useOpenDay = () => useMutation({ mutationFn: (date: string) => api<Note>(`/daily/${date}`, 'POST'), meta })
export const useOpenToday = () => useMutation({ mutationFn: () => api<Note>('/daily/today', 'POST'), meta })
