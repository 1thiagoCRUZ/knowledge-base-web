import { ArchiveIcon, CheckIcon, PencilSimpleIcon, PushPinIcon, PresentationChartIcon, SparkleIcon, StarIcon, TimerIcon, TrashIcon } from '@phosphor-icons/react'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { PaperDate } from '../../../components/ui/PaperDate'
import { useLinks } from '../../../features/notes/api'
import { Markdown } from '../../../features/notes/components/Markdown'
import { useNoteActions } from '../../../features/notes/components/useNoteActions'
import { useSlidesJob, useStartSlides } from '../../../features/slides/api'
import { SlidesProgress } from '../../../features/slides/components/SlidesProgress'
import { isDeck } from '../../../features/slides/parse'
import { useTimer } from '../../../features/pomodoro/timer'
import { renderAttachment } from '../../renderAttachment'
import { shortDate } from '../../../lib/format'
import { NOTE_KEYS } from '../../../lib/query'
import { toast } from '../../../lib/toast'
import type { Note } from '../../../types/api'
import s from './note.module.css'

export function NoteArticle({ note, onEdit }: { note: Note; onEdit: () => void }) {
  const actions = useNoteActions()
  const timer = useTimer()
  const navigate = useNavigate()
  const links = useLinks(note.id)
  const deck = isDeck(note.content)
  const job = useSlidesJob(note.id).data
  const start = useStartSlides()
  const generating = start.isPending || job?.status === 'running'
  const client = useQueryClient()
  const watching = useRef<number | null>(null)

  // Só abre os slides sozinho para quem ficou na nota esperando.
  useEffect(() => {
    if (job?.status === 'running') watching.current = note.id
    if (job?.status !== 'done') return
    for (const queryKey of NOTE_KEYS) void client.invalidateQueries({ queryKey })
    if (watching.current !== note.id) return
    watching.current = null
    toast('Slides criados. Revise antes de apresentar.')
    void navigate(`/notas/${job.noteId}`)
  }, [job, note.id, client, navigate])

  return (
    <article className={s.article}>
      <div className={s.bar}>
        <p className="small muted">
          <Link to="/">Início</Link>{note.category && <> › <Link to={`/?categoria=${note.categoryId}`}>{note.category.name}</Link></>}
          {' · '}atualizada em {shortDate(note.updatedAt)}
        </p>
        <div className="row">
          {note.status === 'inbox' && <button type="button" className="btn primary" onClick={() => actions.approve(note)}><CheckIcon size={16} /> Aprovar</button>}
          {!deck && note.content.trim() && (
            <button type="button" className="btn" disabled={generating} title="O texto desta nota é enviado ao Gemini" onClick={() => start.mutate(note.id)}>
              <SparkleIcon size={15} /> {generating ? 'Gerando slides…' : 'Gerar slides'}
            </button>
          )}
          {deck && <Link className="btn" to={`/apresentar/${note.id}`}><PresentationChartIcon size={15} /> Apresentar</Link>}
          <button type="button" className="btn" onClick={onEdit}><PencilSimpleIcon size={15} /> Editar</button>
          <button type="button" className="btn icon" aria-label="Focar nesta nota" title="Focar nesta nota" onClick={() => timer.start({ articleId: note.id, label: note.title })}><TimerIcon size={18} /></button>
          <button type="button" className="btn icon" aria-label="Favorita" title="Favorita" aria-pressed={note.isFavorite} onClick={() => actions.favorite(note)}><StarIcon size={18} weight={note.isFavorite ? 'fill' : 'regular'} /></button>
          <button type="button" className="btn icon" aria-label="Fixada" title="Fixar" aria-pressed={note.isPinned} onClick={() => actions.pin(note)}><PushPinIcon size={18} weight={note.isPinned ? 'fill' : 'regular'} /></button>
          <button type="button" className="btn icon" aria-label={note.status === 'archived' ? 'Desarquivar' : 'Arquivar'} title={note.status === 'archived' ? 'Desarquivar' : 'Arquivar'} aria-pressed={note.status === 'archived'} onClick={() => actions.archive(note)}><ArchiveIcon size={18} weight={note.status === 'archived' ? 'fill' : 'regular'} /></button>
          <button type="button" className="btn icon" aria-label="Mover para a lixeira" title="Mover para a lixeira" onClick={() => actions.remove(note, () => navigate('/'))}><TrashIcon size={18} /></button>
        </div>
      </div>
      {!deck && <SlidesProgress job={job} />}
      <div className={`paper ${s.sheet}`}>
        <PaperDate iso={note.createdAt} label="Criada em" />
        <h1 className={s.title}>{note.title}</h1>
        {(note.status !== 'active' || note.source === 'n8n' || note.tags.length > 0) && (
          <div className={s.tags}>
            {note.status === 'inbox' && <span>Na entrada</span>}
            {note.source === 'n8n' && <span>Gerada pela IA</span>}
            {note.status === 'archived' && <span>Arquivada</span>}
            {note.tags.map((t) => <Link key={t.id} to={`/?tag=${encodeURIComponent(t.slug)}`}>#{t.slug}</Link>)}
          </div>
        )}
        {note.content.trim() ? <Markdown content={note.content} links={links.data} attachment={renderAttachment} /> : <p className="muted">Nota em branco. Clique em Editar para escrever.</p>}
      </div>
    </article>
  )
}
