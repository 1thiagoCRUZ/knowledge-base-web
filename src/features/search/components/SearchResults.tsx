import { Link, useSearchParams } from 'react-router'
import { Page } from '../../../components/ui/Page'
import { Empty, Loaded } from '../../../components/ui/State'
import { plural } from '../../../lib/format'
import { useDebounced } from '../../../lib/useDebounced'
import { useSearch } from '../api'

const marked = (text: string) =>
  text.replace(/\[\[|\]\]|#{1,6}\s+/g, '').split(/⟪|⟫/).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))

export function SearchResults() {
  const [params] = useSearchParams()
  const q = useDebounced((params.get('q') ?? '').trim())
  const search = useSearch(q)
  return (
    <Page title="Busca" narrow hint={q.length > 1 && search.data && plural(search.data.notes.total + search.data.topics.length, 'resultado', 'resultados')}>
      {q.length < 2 ? <Empty>Digite pelo menos 2 letras na barra de busca.</Empty> : (
        <Loaded query={search}>
          {({ notes, topics }) => (
            <>
              {!notes.total && !topics.length && <Empty>Nada encontrado para "{q}".</Empty>}
              <ul className="list">
                {notes.data.map((n) => (
                  <li key={n.id}>
                    <Link to={`/notas/${n.id}`}><strong>{n.title}</strong></Link>
                    <p className="muted">{n.snippet && marked(n.snippet)}</p>
                  </li>
                ))}
              </ul>
              {topics.length > 0 && <h2>Tópicos de estudo</h2>}
              <ul className="list">
                {topics.map((t) => <li key={t.id}><Link to={`/planos/${t.planId}`}>{t.title}</Link> <span className="muted small">{t.planTitle}</span></li>)}
              </ul>
            </>
          )}
        </Loaded>
      )}
    </Page>
  )
}
