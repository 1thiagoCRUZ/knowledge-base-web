import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '../../lib/http'

export type TopicStatus = 'todo' | 'in_progress' | 'done'
export type Priority = 'low' | 'medium' | 'high'
export interface Progress { totalTopics: number; doneTopics: number; totalMinutes: number; doneMinutes: number; percentDone: number; focusMinutes?: number }
export interface Topic {
  id: number
  title: string
  module: string | null
  status: TopicStatus
  priority: Priority
  estimatedMinutes: number | null
  notes: string | null
  articleId: number | null
  focusMinutes: number
}
export interface Plan { id: number; title: string; description: string | null; aiEnabled: boolean; progress: Progress; topics?: Topic[] }
export type TopicInput = Partial<Pick<Topic, 'title' | 'status' | 'priority'>> & { module?: string; estimatedMinutes?: number; notes?: string; articleId?: number }

const meta = { invalidates: [['plans'], ['stats'], ['search']] }

export const usePlans = () => useQuery({ queryKey: ['plans', 'list'], queryFn: () => api<Plan[]>('/study-plans') })
export const usePlan = (id: number) =>
  useQuery({
    queryKey: ['plans', 'one', id],
    queryFn: () => api<Plan & { topics: Topic[] }>(`/study-plans/${id}`),
    // Enquanto a IA não entrega o roteiro, confere de tempos em tempos.
    refetchInterval: (q) => (q.state.data?.aiEnabled && !q.state.data.topics.length ? 30_000 : false),
  })
export const useCreatePlan = () =>
  useMutation({ mutationFn: (body: { title: string; description?: string; aiEnabled?: boolean; topics?: { title: string }[] }) => api<Plan>('/study-plans', 'POST', body), meta })
export const useUpdatePlan = (id: number) =>
  useMutation({ mutationFn: (body: { title?: string; description?: string; aiEnabled?: boolean }) => api<Plan>(`/study-plans/${id}`, 'PATCH', body), meta })
export const useDeletePlan = () => useMutation({ mutationFn: (id: number) => api<void>(`/study-plans/${id}`, 'DELETE'), meta })
export const useAddTopics = (id: number) =>
  useMutation({ mutationFn: (topics: TopicInput[]) => api<Plan>(`/study-plans/${id}/topics`, 'POST', { topics }), meta })
export const useUpdateTopic = (planId: number) =>
  useMutation({ mutationFn: ({ id, ...body }: TopicInput & { id: number }) => api<Topic>(`/study-plans/${planId}/topics/${id}`, 'PATCH', body), meta })
export const useDeleteTopic = (planId: number) =>
  useMutation({ mutationFn: (id: number) => api<void>(`/study-plans/${planId}/topics/${id}`, 'DELETE'), meta })
export const useReorderTopics = (planId: number) =>
  useMutation({ mutationFn: (topicIds: number[]) => api<Plan>(`/study-plans/${planId}/topics/order`, 'PUT', { topicIds }), meta })
