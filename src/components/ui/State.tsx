import type { ReactNode } from 'react'

export const Skeleton = ({ lines = 4 }: { lines?: number }) => (
  <div aria-busy="true" aria-label="Carregando">
    {Array.from({ length: lines }, (_, i) => <div className="skeleton" key={i} />)}
  </div>
)

export const Empty = ({ children }: { children: ReactNode }) => <div className="empty">{children}</div>

export const ErrorBox = ({ error, retry }: { error: Error; retry?: () => void }) => (
  <div className="error-box" role="alert">
    <p>{error.message}</p>
    {retry && <button type="button" className="btn" onClick={retry}>Tentar de novo</button>}
  </div>
)

interface QueryLike<T> { data: T | undefined; error: Error | null; refetch: () => unknown }

/** Os três estados de toda consulta: carregando, erro e conteúdo. */
export function Loaded<T>({ query, lines, children }: { query: QueryLike<T>; lines?: number; children: (data: T) => ReactNode }) {
  if (query.data !== undefined) return <>{children(query.data)}</>
  if (query.error) return <ErrorBox error={query.error} retry={() => void query.refetch()} />
  return <Skeleton lines={lines} />
}
