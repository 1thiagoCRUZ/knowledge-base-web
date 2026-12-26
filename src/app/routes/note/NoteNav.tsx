import { Link } from 'react-router'
import { useNotes } from '../../../features/notes/api'
import type { Note } from '../../../types/api'
import s from './note.module.css'

/** Vizinhas da nota: a série, ou a categoria quando não há série. */
export function NoteNav({ note }: { note: Note }) {
  const filters = note.series ? { series: note.series } : note.categoryId ? { categoryId: String(note.categoryId) } : {}
  const notes = useNotes(filters, 50)
  const list = [...(notes.data?.notes ?? [])]
  if (note.series) list.sort((a, b) => (a.seriesPosition ?? 0) - (b.seriesPosition ?? 0))
  return (
    <nav className={s.nav} aria-label="Aulas relacionadas">
      <h2>{note.series ?? note.category?.name ?? 'Recentes'}</h2>
      {list.map((n) => <Link key={n.id} to={`/notas/${n.id}`} aria-current={n.id === note.id ? 'page' : undefined}>{n.title}</Link>)}
    </nav>
  )
}
