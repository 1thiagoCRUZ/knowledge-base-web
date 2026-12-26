import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api, query } from '../../lib/http'

export interface SearchResult {
  notes: { total: number; data: { id: number; title: string; status: string; snippet: string | null }[] }
  topics: { id: number; title: string; planId: number; planTitle?: string }[]
}
export const useSearch = (q: string) =>
  useQuery({
    queryKey: ['search', q],
    queryFn: () => api<SearchResult>(`/search${query({ q, limit: 30 })}`),
    enabled: q.length > 1,
    placeholderData: keepPreviousData,
  })
