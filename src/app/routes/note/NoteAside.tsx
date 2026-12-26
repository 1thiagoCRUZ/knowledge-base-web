import { Link } from 'react-router'
import { Attachments } from '../../../features/attachments/components/Attachments'
import { useGraph } from '../../../features/graph/api'
import { GraphView } from '../../../features/graph/components/GraphView'
import { useBacklinks } from '../../../features/notes/api'
import { Versions } from '../../../features/notes/components/Versions'
import { useCardsFromNote, useCards, useNoteDone, useNotePlan } from '../../../features/review/api'
import { shortDate } from '../../../lib/format'
import { toast } from '../../../lib/toast'
import type { Note } from '../../../types/api'
import s from './note.module.css'

function Study({ note }: { note: Note }) {
  const cards = useCards({ articleId: note.id, page: 1 })
  const fromNote = useCardsFromNote()
  const plan = useNotePlan()
  const done = useNoteDone()
  const inRotation = note.nextReviewOn !== null
  return (
    <div className="stack">
      <p className="small muted">
        {cards.data?.meta.total ?? 0} cartões desta nota.
        {inRotation ? ` Reler em ${shortDate(note.nextReviewOn!)}.` : ' Fora da releitura.'}
      </p>
      <button type="button" className="btn" disabled={fromNote.isPending} onClick={() => fromNote.mutate(note.id, { onSuccess: () => toast('Cartões gerados') })}>Gerar cartões do texto</button>
      <Link className="btn" to="/cartoes">Gerenciar cartões</Link>
      <button type="button" className="btn" onClick={() => plan.mutate({ id: note.id, enabled: !inRotation })}>{inRotation ? 'Parar de reler' : 'Agendar releitura'}</button>
      {inRotation && <button type="button" className="btn" onClick={() => done.mutate({ id: note.id, rating: 'good' }, { onSuccess: () => toast('Leitura registrada') })}>Marcar como relida</button>}
    </div>
  )
}

export function NoteAside({ note }: { note: Note }) {
  const graph = useGraph({ center: note.id, depth: 1 })
  const backlinks = useBacklinks(note.id)
  return (
    <aside className={s.aside} aria-label="Conexões e ferramentas">
      <section className="panel stack">
        <h2>Conexões</h2>
        {graph.data && graph.data.nodes.length > 1 ? <GraphView data={graph.data} current={note.id} compact /> : <p className="small muted">Sem ligações. Escreva [[Título]] no texto.</p>}
        {backlinks.data?.map((b) => (
          <p key={b.note.id}><Link to={`/notas/${b.note.id}`}>{b.note.title}</Link><br /><span className="small muted">{b.context?.replace(/\[\[|\]\]/g, '')}</span></p>
        ))}
      </section>
      <details className="panel"><summary>Estudo e revisão</summary><Study note={note} /></details>
      <details className="panel"><summary>Arquivos</summary><Attachments articleId={note.id} /></details>
      <details className="panel"><summary>Histórico de versões</summary><Versions noteId={note.id} /></details>
    </aside>
  )
}
