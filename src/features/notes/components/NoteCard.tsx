import { Archive, ArchiveRestore, Check, EllipsisVertical, Pin, Star, Trash2 } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import { excerpt, hueOf, shortDate } from '../../../lib/format'
import type { Note } from '../../../types/api'
import { useNoteActions } from './useNoteActions'
import s from './notes.module.css'

/** Trecho de busca: a API marca o termo com ⟪ ⟫. */
const marked = (text: string) =>
  text.replace(/\[\[|\]\]|#{1,6}\s+/g, '').split(/⟪|⟫/).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))

export function NoteCard({ note, onIntent }: { note: Note; onIntent?: (id: number) => void }) {
  const actions = useNoteActions()
  const menu = useId()
  const warm = () => onIntent?.(note.id)
  const item = (label: string, icon: React.ReactNode, run: () => void) => (
    <button type="button" popoverTarget={menu} popoverTargetAction="hide" onClick={run}>{icon} {label}</button>
  )
  return (
    <article className={s.card} data-hue={hueOf(note.categoryId)}>
      <h3 className={s.title}>
        <span className="dot" data-hue={hueOf(note.categoryId)} />
        <Link to={`/notas/${note.id}`} onPointerEnter={warm} onFocus={warm}>{note.title}</Link>
        {note.isPinned && <Pin size={14} aria-label="Fixada" />}
        {note.isFavorite && <Star size={14} aria-label="Favorita" />}
      </h3>
      <p className="small muted">
        {shortDate(note.updatedAt)} • {note.source === 'n8n' ? 'Gerada pela IA' : note.category?.name ?? 'Sem categoria'}
      </p>
      <p className={s.excerpt}>{note.snippet ? marked(note.snippet) : excerpt(note.content) || 'Sem conteúdo ainda.'}</p>
      <div className={s.foot}>
        <div className="row grow">
          {note.status === 'inbox' && <span className="pill blue">Na entrada</span>}
          {note.category && <Link className="pill blue" to={`/?categoria=${note.categoryId}`}>{note.category.name}</Link>}
          {note.tags.slice(0, 3).map((t) => <Link className="pill" key={t.id} to={`/?tag=${encodeURIComponent(t.slug)}`}>#{t.slug}</Link>)}
        </div>
        {note.status === 'inbox' && (
          <button type="button" className="btn" onClick={() => actions.approve(note)}><Check size={15} /> Aprovar</button>
        )}
        <button type="button" className="btn icon" aria-label={`Ações de ${note.title}`} popoverTarget={menu}><EllipsisVertical size={16} /></button>
        <div id={menu} popover="auto" className={s.menu}>
          {item(note.isFavorite ? 'Desfavoritar' : 'Favoritar', <Star size={15} />, () => actions.favorite(note))}
          {item(note.isPinned ? 'Desafixar' : 'Fixar', <Pin size={15} />, () => actions.pin(note))}
          {note.status === 'archived'
            ? item('Desarquivar', <ArchiveRestore size={15} />, () => actions.archive(note))
            : item('Arquivar', <Archive size={15} />, () => actions.archive(note))}
          {item('Excluir', <Trash2 size={15} />, () => actions.remove(note))}
        </div>
      </div>
    </article>
  )
}
