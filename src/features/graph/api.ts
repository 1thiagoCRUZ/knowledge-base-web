import { useQuery } from '@tanstack/react-query'
import { api, query } from '../../lib/http'

export interface GraphData {
  nodes: { id: number | string; title: string; categoryId: number | null; linkCount: number; unresolved: boolean }[]
  edges: { source: number | string; target: number | string }[]
}

export const useGraph = (params: { center?: number; depth?: number; includeArchived?: boolean; includeUnresolved?: boolean } = {}) =>
  useQuery({ queryKey: ['graph', params], queryFn: () => api<GraphData>(`/graph${query(params)}`) })
