import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/http'

/** Em que pé está a geração, do jeito que a API conta. */
export type SlidesJob =
  | { status: 'idle' }
  | { status: 'running'; step: 'reading' | 'busy' | 'writing' | 'saving'; slide: number; startedAt: string }
  | { status: 'done'; noteId: number }
  | { status: 'error'; message: string }

const key = (noteId: number) => ['slides-job', noteId]

/** Consulta a cada segundo enquanto a IA trabalha; voltar à nota retoma o andamento. */
export const useSlidesJob = (noteId: number) =>
  useQuery({
    queryKey: key(noteId),
    queryFn: () => api<SlidesJob>(`/articles/${noteId}/slides`),
    staleTime: 0,
    refetchInterval: (query) => (query.state.data?.status === 'running' ? 1000 : false),
  })

export function useStartSlides() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (noteId: number) => api<SlidesJob>(`/articles/${noteId}/slides`, 'POST'),
    onSuccess: (job, noteId) => client.setQueryData(key(noteId), job),
  })
}
