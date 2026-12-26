import { useMutation, useQuery } from '@tanstack/react-query'
import { api, download } from '../../lib/http'

export interface Me { id: number; name: string; email: string }
export const useMe = () => useQuery({ queryKey: ['me'], queryFn: () => api<Me>('/users/me') })
export const useHealth = () => useQuery({ queryKey: ['health'], queryFn: () => api<{ status: string }>('/health'), retry: false })
export const useSaveMe = () =>
  useMutation({ mutationFn: (body: { name: string; email: string }) => api<Me>('/users/me', 'PATCH', body), meta: { invalidates: [['me']] } })
export const usePassword = () =>
  useMutation({ mutationFn: (body: { currentPassword: string; newPassword: string }) => api<void>('/users/me/password', 'PATCH', body) })
export const useLogoutAll = () => useMutation({ mutationFn: () => api<void>('/auth/logout-all', 'POST') })
export const useExport = () =>
  useMutation({
    mutationFn: (attachments: boolean) => download(`/export?attachments=${attachments}`, `estudos-${new Date().toISOString().slice(0, 10)}.zip`),
  })
export const useBackup = () => useMutation({ mutationFn: () => api<{ file: string; bytes: number }>('/export/backup', 'POST') })
