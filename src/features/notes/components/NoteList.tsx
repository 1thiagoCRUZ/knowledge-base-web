import { SquaresFourIcon, ListBulletsIcon } from '@phosphor-icons/react'
import { useState, type ReactNode } from 'react'
import { Empty, Loaded } from '../../../components/ui/State'
import { useNotes, type NoteFilters } from '../api'
import { NoteCard } from './NoteCard'
import s from './notes.module.css'

interface Props { title: string; heading?: ReactNode; filters: NoteFilters; empty: ReactNode; onIntent?: (id: number) => void }

export function NoteList({ title, heading, filters, empty, onIntent }: Props) {
  const [view, setView] = useState(() => localStorage.getItem('sb.view2') ?? 'list')
  const notes = useNotes(filters)
  const choose = (next: string) => {
    setView(next)
    localStorage.setItem('sb.view2', next)
  }
  return (
    <section className="stack">
      <div className="spread">
        {heading ?? <h1>{title} {notes.data && <span className="muted small num">{notes.data.total}</span>}</h1>}
        <div className="segmented">
          <button type="button" aria-label="Ver em grade" aria-pressed={view === 'grid'} onClick={() => choose('grid')}><SquaresFourIcon size={16} /></button>
          <button type="button" aria-label="Ver em lista" aria-pressed={view === 'list'} onClick={() => choose('list')}><ListBulletsIcon size={16} /></button>
        </div>
      </div>
      <Loaded query={notes}>
        {({ notes: items }) =>
          items.length === 0 ? (
            <Empty>{empty}</Empty>
          ) : (
            <div className={view === 'grid' ? s.grid : s.rows}>
              {items.map((n) => <NoteCard key={n.id} note={n} onIntent={onIntent} />)}
            </div>
          )
        }
      </Loaded>
      {notes.hasNextPage && (
        <button type="button" className="btn" disabled={notes.isFetchingNextPage} onClick={() => void notes.fetchNextPage()}>
          {notes.isFetchingNextPage ? 'Carregando…' : 'Carregar mais'}
        </button>
      )}
    </section>
  )
}
