import { useMutation } from '@tanstack/react-query'
import { api } from '../../lib/http'
import { NOTE_KEYS } from '../../lib/query'

/** A IA leva alguns segundos; o resultado é uma nota nova na caixa de entrada. */
export const useGenerateSlides = () =>
  useMutation({ mutationFn: (noteId: number) => api<{ id: number; title: string }>(`/articles/${noteId}/slides`, 'POST'), meta: { invalidates: NOTE_KEYS } })
