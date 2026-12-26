import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query'
import { api, query } from '../../lib/http'
import { NOTE_KEYS } from '../../lib/query'
import type { Note, NoteRef, NoteStatus, Page } from '../../types/api'

export interface NoteFilters {
  status?: NoteStatus
  favorite?: boolean
  categoryId?: string
  tag?: string
  source?: string
  series?: string
  search?: string
}

export interface NoteInput {
  title?: string
  content?: string
  slug?: string
  categoryId?: number | null
  tagIds?: number[]
  aliases?: string[]
  status?: NoteStatus
  isPinned?: boolean
  isFavorite?: boolean
  series?: string | null
  seriesPosition?: number | null
}

export interface ImportResult { imported: number; skipped: { file: string; reason: string }[] }
export interface Version { id: number; title: string; createdAt: string; content?: string }

export const useNotes = (filters: NoteFilters, limit = 20) =>
  useInfiniteQuery({
    queryKey: ['notes', 'list', filters, limit],
    queryFn: ({ pageParam }) => api<Page<Note>>(`/articles${query({ ...filters, page: pageParam, limit })}`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined),
    select: (data) => ({ notes: data.pages.flatMap((p) => p.data), total: data.pages[0].meta.total }),
  })

export const noteQuery = (id: number) => ({ queryKey: ['notes', 'one', id], queryFn: () => api<Note>(`/articles/${id}`) })
export const useNote = (id: number) => useQuery({ ...noteQuery(id), enabled: id > 0 })

export interface Backlink { note: NoteRef; context: string | null }
export interface OutgoingLink { title: string; resolved: boolean; note: NoteRef | null }
export const useBacklinks = (id: number) =>
  useQuery({ queryKey: ['notes', 'backlinks', id], queryFn: () => api<Backlink[]>(`/articles/${id}/backlinks`) })
export const useLinks = (id: number) =>
  useQuery({ queryKey: ['notes', 'links', id], queryFn: () => api<OutgoingLink[]>(`/articles/${id}/links`) })

const meta = { invalidates: NOTE_KEYS }

export const useCreateNote = () =>
  useMutation({ mutationFn: (input: NoteInput) => api<Note>('/articles', 'POST', input), meta })
export const useCapture = () =>
  useMutation({ mutationFn: (content: string) => api<Note>('/articles/capture', 'POST', { content }), meta })
export const useUpdateNote = () =>
  useMutation({ mutationFn: ({ id, ...input }: NoteInput & { id: number }) => api<Note>(`/articles/${id}`, 'PATCH', input), meta })
export const useTrashNote = () => useMutation({ mutationFn: (id: number) => api<void>(`/articles/${id}`, 'DELETE'), meta })
export const useRestoreNote = () =>
  useMutation({ mutationFn: (id: number) => api<Note>(`/articles/${id}/restore`, 'POST'), meta })

export const useTrash = () => useQuery({ queryKey: ['notes', 'trash'], queryFn: () => api<Page<Note>>('/articles/trash?limit=100') })
export const useDeleteForever = () =>
  useMutation({ mutationFn: (id: number) => api<void>(`/articles/${id}/permanent`, 'DELETE'), meta })
export const useEmptyTrash = () =>
  useMutation({ mutationFn: () => api<{ deleted: number }>('/articles/trash', 'DELETE'), meta })

export const useVersions = (id: number) =>
  useQuery({ queryKey: ['notes', 'versions', id], queryFn: () => api<Version[]>(`/articles/${id}/versions`) })
export const useVersion = (id: number, versionId: number | null) =>
  useQuery({
    queryKey: ['notes', 'version', id, versionId],
    queryFn: () => api<Version>(`/articles/${id}/versions/${versionId}`),
    enabled: versionId !== null,
  })
export const useRestoreVersion = (id: number) =>
  useMutation({ mutationFn: (versionId: number) => api<Note>(`/articles/${id}/versions/${versionId}/restore`, 'POST'), meta })

export const useImport = () =>
  useMutation({
    mutationFn: ({ files, status }: { files: File[]; status: NoteStatus }) => {
      const form = new FormData()
      files.forEach((f) => form.append('files', f))
      form.append('status', status)
      return api<ImportResult>('/articles/import', 'POST', form)
    },
    meta,
  })
