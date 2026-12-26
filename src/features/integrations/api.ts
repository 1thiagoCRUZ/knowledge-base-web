import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, query } from '../../lib/http'
import { NOTE_KEYS } from '../../lib/query'
import type { Page } from '../../types/api'

export interface Delivery {
  id: number
  externalId: string | null
  title: string | null
  outcome: 'created' | 'updated' | 'conflict' | 'error'
  httpStatus: number
  articleId: number | null
  error: string | null
  replayOf: number | null
  createdAt: string
  payload?: unknown
}

/** Consulta o histórico de tempos em tempos (parado com a aba escondida). */
export const useDeliveries = (params: { page?: number; outcome?: string; limit?: number; externalId?: string } = {}) =>
  useQuery({
    queryKey: ['deliveries', params],
    queryFn: () => api<Page<Delivery>>(`/integrations/n8n/deliveries${query(params)}`),
    refetchInterval: 20_000,
  })
export const useDelivery = (id: number | null) =>
  useQuery({ queryKey: ['deliveries', 'one', id], queryFn: () => api<Delivery>(`/integrations/n8n/deliveries/${id}`), enabled: id !== null })
export const useReplay = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api<{ status: string }>(`/integrations/n8n/deliveries/${id}/replay`, 'POST'),
    meta: { invalidates: [['categories'], ...NOTE_KEYS] },
    // Recusa (409) também entra no histórico, então atualiza com sucesso ou erro.
    onSettled: () => client.invalidateQueries({ queryKey: ['deliveries'] }),
  })
}
