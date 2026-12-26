import { useMutation, useQuery } from '@tanstack/react-query'
import { api, query } from '../../lib/http'
import type { Page } from '../../types/api'

export interface Attachment {
  id: number
  articleId: number | null
  originalName: string
  mimeType: string
  sizeBytes: number
  createdAt: string
}

const meta = { invalidates: [['attachments']] }

export const useAttachments = (articleId?: number) =>
  useQuery({
    queryKey: ['attachments', articleId ?? 'all'],
    queryFn: () => api<Page<Attachment>>(`/attachments${query({ articleId, limit: 100 })}`),
  })
export const useUpload = (articleId?: number) =>
  useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      if (articleId) form.append('articleId', String(articleId))
      return api<Attachment>('/attachments', 'POST', form)
    },
    meta,
  })
export const useDeleteAttachment = () => useMutation({ mutationFn: (id: number) => api<void>(`/attachments/${id}`, 'DELETE'), meta })
/** Link temporário que abre sem login. */
export const createLink = (id: number) => api<{ url: string; expiresAt: string }>(`/attachments/${id}/url`, 'POST', { ttlSeconds: 3600 })
/** URL assinada para exibir no texto; renovada antes de vencer. */
export const useAttachmentUrl = (id: number) =>
  useQuery({ queryKey: ['attachments', 'url', id], queryFn: () => createLink(id), staleTime: 50 * 60_000 })
