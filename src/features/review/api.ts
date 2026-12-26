import { useMutation, useQuery, type QueryKey } from '@tanstack/react-query'
import { api, query } from '../../lib/http'
import type { Page } from '../../types/api'

export type Grade = 'again' | 'hard' | 'good' | 'easy'
export interface Card {
  id: number
  articleId: number | null
  front: string
  back: string
  dueOn: string
  intervalDays: number
  suspended: boolean
  state: string
}
export interface Queue { cards: (Card & { preview: Record<Grade, number> })[] }
export interface CardStats {
  today: { reviews: number; newCards: number; correct: number }
  cards: { newCards: number; learning: number; review: number; suspended: number }
  retentionPercent: number | null
  totalReviews: number
}
export interface ReviewToday {
  total: number
  flashcards: { due: number; newAvailable: number; total: number }
  notes: { total: number; items: { id: number; title: string; reviewCount: number; dueOn: string }[] }
}

const keys: QueryKey[] = [['cards'], ['review'], ['stats']]
const meta = { invalidates: keys }

export const useToday = () => useQuery({ queryKey: ['review', 'today'], queryFn: () => api<ReviewToday>('/review/today') })
export const useQueue = () => useQuery({ queryKey: ['cards', 'queue'], queryFn: () => api<Queue>('/flashcards/queue') })
export const useCardStats = () => useQuery({ queryKey: ['cards', 'stats'], queryFn: () => api<CardStats>('/flashcards/stats?days=30') })
export const useCards = (params: { search?: string; state?: string; articleId?: number; page: number }) =>
  useQuery({ queryKey: ['cards', 'list', params], queryFn: () => api<Page<Card>>(`/flashcards${query({ ...params, limit: 30 })}`) })
export const useCard = (id: number | null) =>
  useQuery({ queryKey: ['cards', 'one', id], queryFn: () => api<Card>(`/flashcards/${id}`), enabled: id !== null })

export const useGrade = () =>
  useMutation({ mutationFn: ({ id, grade }: { id: number; grade: Grade }) => api<Card>(`/flashcards/${id}/review`, 'POST', { grade }), meta })
export const useSaveCard = () =>
  useMutation({
    mutationFn: ({ id, ...body }: { id?: number; front?: string; back?: string; articleId?: number; suspended?: boolean }) =>
      id ? api<Card>(`/flashcards/${id}`, 'PATCH', body) : api<Card>('/flashcards', 'POST', body),
    meta,
  })
export const useBulkCards = () =>
  useMutation({
    mutationFn: (body: { articleId?: number; cards: { front: string; back: string }[] }) => api<unknown>('/flashcards/bulk', 'POST', body),
    meta,
  })
export const useCardsFromNote = () =>
  useMutation({ mutationFn: (articleId: number) => api<unknown>(`/flashcards/from-note/${articleId}`, 'POST'), meta })
export const useDeleteCard = () => useMutation({ mutationFn: (id: number) => api<void>(`/flashcards/${id}`, 'DELETE'), meta })

export const useNotePlan = () =>
  useMutation({
    mutationFn: ({ id, enabled }: { id: number; enabled: boolean }) => api<unknown>(`/review/notes/${id}`, 'PUT', { enabled }),
    meta: { invalidates: [...keys, ['notes']] },
  })
export const useNoteDone = () =>
  useMutation({
    mutationFn: ({ id, rating }: { id: number; rating: 'again' | 'good' | 'easy' }) => api<unknown>(`/review/notes/${id}/done`, 'POST', { rating }),
    meta: { invalidates: [...keys, ['notes']] },
  })
