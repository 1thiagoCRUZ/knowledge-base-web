import { MutationCache, QueryClient, type QueryKey } from '@tanstack/react-query'
import { ApiError } from './http'
import { toast } from './toast'

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** Caches que a mutação deixa desatualizados. */
      invalidates?: QueryKey[]
    }
  }
}

/** O que muda quando uma nota muda. */
export const NOTE_KEYS: QueryKey[] = [['notes'], ['graph'], ['search'], ['tags'], ['review'], ['daily'], ['stats']]

export const queryClient: QueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (count, error) => !(error instanceof ApiError && error.status < 500 && error.status > 0) && count < 2,
    },
  },
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _context, mutation) => {
      for (const queryKey of mutation.meta?.invalidates ?? []) void queryClient.invalidateQueries({ queryKey })
    },
    onError: (error) => toast(error.message),
  }),
})
