import { Archive, Check, Pencil, Pin, Star, Timer, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { useLinks } from '../../../features/notes/api'
import { Markdown } from '../../../features/notes/components/Markdown'
import { useNoteActions } from '../../../features/notes/components/useNoteActions'
import { headings, slugify } from '../../../features/notes/components/wikilinks'
import { useTimer } from '../../../features/pomodoro/timer'
import { shortDate } from '../../../lib/format'
import type { Note } from '../../../types/api'
import s from './note.module.css'

export function NoteArticle({ note, onEdit }: { note: Note; onEdit: () => void }) {
  const actions = useNoteActions()
  const timer = useTimer()
  const navigate = useNavigate()
  const links = useLinks(note.id)
  const sections = headings(note.content)
  return (
    <article className={s.article}>
      <p className="small muted">
        <Link to="/">Início</Link>{note.category && <> › <Link to={`/?categoria=${note.categoryId}`}>{note.category.name}</Link></>}
      </p>
      <div className="row">
        {note.status === 'inbox' && <span className="pill blue">Na entrada</span>}
        {note.source === 'n8n' && <span className="pill blue">Gerada pela IA</span>}
        {note.status === 'archived' && <span className="pill">Arquivada</span>}
        {note.tags.map((t) => <Link key={t.id} className="pill" to={`/?tag=${encodeURIComponent(t.slug)}`}>#{t.slug}</Link>)}
      </div>
      <h1 className={s.title}>{note.title}</h1>
      <div className="spread">
        <span className="small muted">Atualizada em {shortDate(note.updatedAt)}</span>
        <div className="row">
          {note.status === 'inbox' && <button type="button" className="btn primary" onClick={() => actions.approve(note)}><Check size={16} /> Aprovar</button>}
          <button type="button" className="btn" onClick={onEdit}><Pencil size={15} /> Editar</button>
          <button type="button" className="btn icon" aria-label="Focar nesta nota" title="Focar nesta nota" onClick={() => timer.start({ articleId: note.id, label: note.title })}><Timer size={18} /></button>
          <button type="button" className="btn icon" aria-label="Favorita" aria-pressed={note.isFavorite} onClick={() => actions.favorite(note)}><Star size={18} /></button>
          <button type="button" className="btn icon" aria-label="Fixada" aria-pressed={note.isPinned} onClick={() => actions.pin(note)}><Pin size={18} /></button>
          <button type="button" className="btn icon" aria-label={note.status === 'archived' ? 'Desarquivar' : 'Arquivar'} aria-pressed={note.status === 'archived'} onClick={() => actions.archive(note)}><Archive size={18} /></button>
          <button type="button" className="btn icon" aria-label="Mover para a lixeira" onClick={() => actions.remove(note, () => navigate('/'))}><Trash2 size={18} /></button>
        </div>
      </div>
      {sections.length > 1 && (
        <nav className="panel" aria-label="Nesta aula">
          <strong>Nesta aula</strong>
          <ul className={s.toc}>{sections.map((h) => <li key={h}><a href={`#${slugify(h)}`}>{h}</a></li>)}</ul>
        </nav>
      )}
      {note.content.trim() ? <Markdown content={note.content} links={links.data} /> : <p className="muted">Nota em branco. Clique em Editar para escrever.</p>}
    </article>
  )
}
