import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/http'

export interface Day { date: string; focusMinutes: number; flashcardReviews: number; topicsCompleted: number; notesReviewed: number }
export interface StudyStats {
  streak: { current: number; longest: number }
  totals: { focusMinutes: number; flashcardReviews: number; topicsCompleted: number; notesReviewed: number; activeDays: number }
  daily: Day[]
  byPlan: { id: number; title: string; focusMinutes: number }[]
  byTag: { name?: string; slug?: string; focusMinutes: number }[]
}
export const useStudyStats = (days: number) =>
  useQuery({ queryKey: ['stats', days], queryFn: () => api<StudyStats>(`/stats/study?days=${days}`) })
