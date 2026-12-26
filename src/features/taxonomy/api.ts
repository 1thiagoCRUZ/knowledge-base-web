import { useMutation, useQuery, type QueryKey } from '@tanstack/react-query'
import { api } from '../../lib/http'
import type { Category, Tag, TagNode } from '../../types/api'

export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: () => api<Category[]>('/categories') })
export const useTags = () => useQuery({ queryKey: ['tags', 'list'], queryFn: () => api<Tag[]>('/tags') })
export const useTagTree = () => useQuery({ queryKey: ['tags', 'tree'], queryFn: () => api<TagNode[]>('/tags/tree') })

const keys: QueryKey[] = [['categories'], ['tags'], ['notes'], ['graph']]
const meta = { invalidates: keys }

export const useSaveCategory = () =>
  useMutation({
    mutationFn: ({ id, name }: { id?: number; name: string }) =>
      id ? api<Category>(`/categories/${id}`, 'PATCH', { name }) : api<Category>('/categories', 'POST', { name }),
    meta,
  })
export const useDeleteCategory = () => useMutation({ mutationFn: (id: number) => api<void>(`/categories/${id}`, 'DELETE'), meta })
export const useSaveTag = () =>
  useMutation({
    mutationFn: ({ id, ...body }: { id?: number; name: string; slug?: string }) =>
      id ? api<Tag>(`/tags/${id}`, 'PATCH', body) : api<Tag>('/tags', 'POST', body),
    meta,
  })
export const useDeleteTag = () => useMutation({ mutationFn: (id: number) => api<void>(`/tags/${id}`, 'DELETE'), meta })
